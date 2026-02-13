import { Application, Router } from 'express';
import { registerRoutes } from '../utils/routeRegistry';
import { authRoutes } from '../modules/auth';
import { taskRoutes } from '../modules/task';
import { adminRoutes } from '../modules/admin';

const healthRouter = Router();
registerRoutes(healthRouter, [
  {
    method: 'get',
    path: '/',
    handler: (_req, res) => res.json({ status: 'ok', service: 'task-system' }),
  },
]);

const mountDefs: { path: string; router: Router }[] = [
  { path: '/health', router: healthRouter },
  { path: '/api/auth', router: authRoutes },
  { path: '/api/tasks', router: taskRoutes },
  { path: '/api/admin', router: adminRoutes },
];

export function mountRoutes(app: Application): void {
  mountDefs.forEach(({ path, router }) => app.use(path, router));
}
