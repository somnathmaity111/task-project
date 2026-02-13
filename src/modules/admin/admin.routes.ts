import { Router } from 'express';
import { authMiddleware, requireAdmin } from '../../middleware/auth';
import { registerAuthRoutes } from '../../utils/routeRegistry';
import { AdminController } from './admin.controller';

const router = Router();
const controller = new AdminController();

registerAuthRoutes(router, [authMiddleware, requireAdmin], [
  { method: 'get', path: '/tasks/timeout', handler: controller.listTimeout.bind(controller) },
  { method: 'patch', path: '/tasks/:taskId/reassign', handler: controller.reassign.bind(controller) },
]);

export default router;
