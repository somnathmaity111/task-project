import { Router } from 'express';
import { registerRoutes } from '../../utils/routeRegistry';
import { AuthController } from './auth.controller';

const router = Router();
const controller = new AuthController();

registerRoutes(router, [
  { method: 'post', path: '/node', handler: controller.nodeLogin.bind(controller) },
  { method: 'post', path: '/admin', handler: controller.adminLogin.bind(controller) },
]);

export default router;
