import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import type { AuthRequest } from '../../middleware/auth';
import type { CreateTaskBody } from '../../types';
import { TaskService } from './task.service';
import { toApiTask } from './task.mapper';
import type { TaskStatus } from '../../types';

export class TaskController {
  constructor(private readonly taskService: TaskService = new TaskService()) {}

  async create(req: AuthRequest, res: Response): Promise<void> {
    const body = req.body as CreateTaskBody;
    const taskId = body?.task_id ?? uuidv4();
    const taskType = body?.task_type;
    const taskDetails = body?.task_details ?? {};
    const assignedNodeId = body?.assigned_node_id;
    const status = (body?.status ?? 'pending') as TaskStatus;

    if (!taskType || typeof taskType !== 'string') {
      res.status(400).json({ error: 'task_type required' });
      return;
    }
    if (!assignedNodeId || typeof assignedNodeId !== 'string') {
      res.status(400).json({ error: 'assigned_node_id is mandatory' });
      return;
    }
    if (!TaskService.isValidStatus(status)) {
      res.status(400).json({ error: 'Invalid status' });
      return;
    }

    try {
      const task = await this.taskService.create({
        taskId,
        taskType,
        taskDetails,
        assignedNodeId,
        status,
      });
      res.status(201).json(toApiTask(task));
    } catch (e: unknown) {
      const err = e as { code?: string };
      if (err?.code === 'P2002') {
        res.status(409).json({ error: 'Task with this task_id already exists' });
        return;
      }
      res.status(500).json({ error: 'Failed to create task' });
    }
  }

  async list(req: AuthRequest, res: Response): Promise<void> {
    const nodeId = req.nodeId!;
    const status = typeof req.query.status === 'string' ? (req.query.status as TaskStatus) : undefined;
    if (status && !TaskService.isValidStatus(status)) {
      res.status(400).json({ error: 'Invalid status filter' });
      return;
    }
    const tasks = await this.taskService.getTasksForNode(nodeId, status);
    res.json({ tasks: tasks.map(toApiTask) });
  }

  async getOne(req: AuthRequest, res: Response): Promise<void> {
    const { taskId } = req.params;
    const nodeId = req.nodeId!;
    const task = await this.taskService.getTaskByTaskId(taskId);
    if (!task) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }
    if (task.assignedNodeId !== nodeId) {
      res.status(403).json({ error: 'Not authorized to access this task' });
      return;
    }
    res.json(toApiTask(task));
  }

  async updateStatus(req: AuthRequest, res: Response): Promise<void> {
    const { taskId } = req.params;
    const nodeId = req.nodeId!;
    const { status, version } = req.body || {};
    if (!status || !TaskService.isValidStatus(status)) {
      res.status(400).json({ error: 'Invalid status' });
      return;
    }
    const result = await this.taskService.updateTaskStatus(taskId, nodeId, status as TaskStatus, version);
    if (result === null) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }
    if (result === 'forbidden') {
      res.status(403).json({ error: 'Not authorized to update this task' });
      return;
    }
    if (result === 'invalid_transition') {
      res.status(400).json({ error: 'Invalid status transition' });
      return;
    }
    if (result === 'version_mismatch') {
      res.status(409).json({ error: 'Version mismatch; retry with latest task version' });
      return;
    }
    res.json(toApiTask(result));
  }
}
