import { TaskService } from '../task/task.service';
import type { Task } from '@prisma/client';

export class AdminService {
  private readonly taskService: TaskService;

  constructor(taskService?: TaskService) {
    this.taskService = taskService ?? new TaskService();
  }

  async getTaskByTaskId(taskId: string) {
    return this.taskService.getTaskByTaskId(taskId);
  }

  async reassignTask(taskId: string, newAssignedNodeId: string): Promise<Task | null> {
    return this.taskService.reassignTask(taskId, newAssignedNodeId);
  }

  async getTimedOutTasks(): Promise<Task[]> {
    return this.taskService.getTimedOutTasks();
  }
}
