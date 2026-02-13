import { Router } from 'express';
import { authMiddleware, requireNode, requireAdmin } from '../../middleware/auth';
import { registerAuthRoutes } from '../../utils/routeRegistry';
import { TaskController } from './task.controller';

const router = Router();
const controller = new TaskController();

registerAuthRoutes(router, [authMiddleware], [
  { method: 'post', path: '/', middlewares: [requireAdmin], handler: controller.create.bind(controller) },
  { method: 'get', path: '/', middlewares: [requireNode], handler: controller.list.bind(controller) },
  { method: 'get', path: '/:taskId', middlewares: [requireNode], handler: controller.getOne.bind(controller) },
  { method: 'patch', path: '/:taskId/status', middlewares: [requireNode], handler: controller.updateStatus.bind(controller) },
]);

export default router;
