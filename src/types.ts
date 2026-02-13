export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'failed';

export interface JwtPayload {
  sub: string;
  role: 'node' | 'admin';
  iat?: number;
  exp?: number;
}

export interface CreateTaskBody {
  task_id: string;
  task_type: string;
  task_details?: Record<string, unknown>;
  assigned_node_id: string;
  status?: TaskStatus;
}

export interface UpdateStatusBody {
  status: TaskStatus;
  version?: number;
}

export interface ReassignBody {
  new_assigned_node_id: string;
}
