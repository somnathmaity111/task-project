import type { Task } from '@prisma/client';

export function toApiTask(task: Task) {
  return {
    task_id: task.taskId,
    task_type: task.taskType,
    task_details: task.taskDetails,
    assigned_node_id: task.assignedNodeId,
    status: task.status,
    version: task.version,
    started_at: task.startedAt?.toISOString() ?? null,
    completed_at: task.completedAt?.toISOString() ?? null,
    timeout_at: task.timeoutAt?.toISOString() ?? null,
    created_at: task.createdAt.toISOString(),
    updated_at: task.updatedAt.toISOString(),
  };
}
