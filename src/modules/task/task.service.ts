import { config } from '../../config';
import { BaseService } from '../../core/base';
import type { TaskStatus } from '../../types';
import type { Task } from '@prisma/client';
import { TaskRepository } from './task.repository';

const VALID_STATUSES: TaskStatus[] = ['pending', 'in_progress', 'completed', 'failed'];

const ALLOWED_TRANSITIONS: Record<TaskStatus, TaskStatus[]> = {
  pending: ['in_progress', 'completed', 'failed'],
  in_progress: ['completed', 'failed'],
  completed: ['completed'],
  failed: ['failed'],
};

export class TaskService extends BaseService {
  private readonly taskRepository: TaskRepository;

  constructor(taskRepository?: TaskRepository) {
    super();
    this.taskRepository = taskRepository ?? new TaskRepository();
  }

  static isAllowedTransition(current: TaskStatus, next: TaskStatus): boolean {
    return ALLOWED_TRANSITIONS[current]?.includes(next) ?? false;
  }

  static isValidStatus(s: string): s is TaskStatus {
    return VALID_STATUSES.includes(s as TaskStatus);
  }

  async create(params: {
    taskId: string;
    taskType: string;
    taskDetails: object;
    assignedNodeId: string;
    status?: TaskStatus;
  }): Promise<Task> {
    const status = (params.status ?? 'pending') as TaskStatus;
    if (!TaskService.isValidStatus(status)) throw new Error('Invalid status');
    return this.taskRepository.create({
      taskId: params.taskId,
      taskType: params.taskType,
      taskDetails: params.taskDetails ?? {},
      assignedNodeId: params.assignedNodeId,
      status,
    });
  }

  async getTasksForNode(assignedNodeId: string, status?: TaskStatus): Promise<Task[]> {
    return this.taskRepository.findManyByAssignedNode(assignedNodeId, status);
  }

  async getTaskByTaskId(taskId: string): Promise<Task | null> {
    return this.taskRepository.findByTaskId(taskId);
  }

  async updateTaskStatus(
    taskId: string,
    assignedNodeId: string,
    newStatus: TaskStatus,
    clientVersion?: number
  ): Promise<Task | null | 'forbidden' | 'invalid_transition' | 'version_mismatch'> {
    const task = await this.taskRepository.findByTaskId(taskId);
    if (!task) return null;
    if (task.assignedNodeId !== assignedNodeId) return 'forbidden';
    if (!TaskService.isAllowedTransition(task.status as TaskStatus, newStatus)) return 'invalid_transition';
    if (clientVersion !== undefined && task.version !== clientVersion) return 'version_mismatch';

    if (task.status === newStatus) {
      return task;
    }

    const now = new Date();
    const updates: {
      status: TaskStatus;
      version: number;
      startedAt?: Date;
      completedAt?: Date;
      timeoutAt?: Date | null;
    } = {
      status: newStatus,
      version: task.version + 1,
    };
    if (newStatus === 'in_progress') {
      updates.startedAt = now;
      updates.timeoutAt = new Date(now.getTime() + config.taskTimeoutMinutes * 60 * 1000);
    }
    if (newStatus === 'completed' || newStatus === 'failed') {
      updates.completedAt = now;
      updates.timeoutAt = null;
    }

    return this.taskRepository.updateStatus(taskId, updates);
  }

  async reassignTask(taskId: string, newAssignedNodeId: string): Promise<Task | null> {
    const task = await this.taskRepository.findByTaskId(taskId);
    if (!task) return null;
    return this.taskRepository.reassign(taskId, newAssignedNodeId, task.version + 1);
  }

  async getTimedOutTasks(): Promise<Task[]> {
    return this.taskRepository.findTimedOut();
  }
}
