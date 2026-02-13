import { Router, RequestHandler, Response } from 'express';
import type { AuthRequest } from '../middleware/auth';
import { asyncHandlerAuth } from './asyncHandler';

export type HttpMethod = 'get' | 'post' | 'patch' | 'put' | 'delete';

export interface AuthRouteDef {
  method: HttpMethod;
  path: string;
  middlewares?: RequestHandler[];
  handler: (req: AuthRequest, res: Response) => Promise<void>;
}

export function registerAuthRoutes(
  router: Router,
  globalMiddlewares: RequestHandler[],
  routeDefs: AuthRouteDef[]
): void {
  globalMiddlewares.forEach((m) => router.use(m));
  routeDefs.forEach(({ method, path, middlewares = [], handler }) => {
    (router[method] as (path: string, ...handlers: RequestHandler[]) => Router)(
      path,
      ...middlewares,
      asyncHandlerAuth(handler)
    );
  });
}

export interface RouteDef {
  method: HttpMethod;
  path: string;
  handler: RequestHandler;
}

export function registerRoutes(router: Router, routeDefs: RouteDef[]): void {
  routeDefs.forEach(({ method, path, handler }) => {
    (router[method] as (path: string, ...handlers: RequestHandler[]) => Router)(path, handler);
  });
}
