import { Request, Response, NextFunction } from 'express';
import type { AuthRequest } from '../middleware/auth';

type AsyncHandler = (req: Request, res: Response) => Promise<void>;
type AsyncAuthHandler = (req: AuthRequest, res: Response) => Promise<void>;

export function asyncHandler(fn: AsyncHandler) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res).catch(next);
  };
}

export function asyncHandlerAuth(fn: AsyncAuthHandler) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req as AuthRequest, res).catch(next);
  };
}
