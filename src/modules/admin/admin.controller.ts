import { Response } from 'express';
import type { AuthRequest } from '../../middleware/auth';
import type { ReassignBody } from '../../types';
import { AdminService } from './admin.service';

export class AdminController {
  constructor(private readonly adminService: AdminService = new AdminService()) {}

  async reassign(req: AuthRequest, res: Response): Promise<void> {
    const { taskId } = req.params;
    const body = req.body as ReassignBody;
    const newAssignedNodeId = body?.new_assigned_node_id;
    if (!newAssignedNodeId || typeof newAssignedNodeId !== 'string') {
      res.status(400).json({ error: 'new_assigned_node_id required' });
      return;
    }
    const task = await this.adminService.getTaskByTaskId(taskId);
    if (!task) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }
    const updated = await this.adminService.reassignTask(taskId, newAssignedNodeId);
    res.json({
      task_id: updated!.taskId,
      assigned_node_id: updated!.assignedNodeId,
      version: updated!.version,
      message: 'Task reassigned',
    });
  }

  async listTimeout(_req: AuthRequest, res: Response): Promise<void> {
    const tasks = await this.adminService.getTimedOutTasks();
    res.json({
      timed_out_tasks: tasks.map((t) => ({
        task_id: t.taskId,
        assigned_node_id: t.assignedNodeId,
        status: t.status,
        timeout_at: t.timeoutAt?.toISOString() ?? null,
        started_at: t.startedAt?.toISOString() ?? null,
      })),
    });
  }
}
