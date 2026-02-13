import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../auth';
import type { JwtPayload } from '../types';

export interface AuthRequest extends Request {
  auth?: JwtPayload;
  nodeId?: string;
}

export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing or invalid Authorization header' });
    return;
  }
  const token = authHeader.slice(7);
  try {
    const payload = verifyToken(token);
    req.auth = payload;
    if (payload.role === 'node') req.nodeId = payload.sub;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

export function requireNode(req: AuthRequest, res: Response, next: NextFunction): void {
  if (!req.auth || req.auth.role !== 'node' || !req.nodeId) {
    res.status(403).json({ error: 'Node authentication required' });
    return;
  }
  next();
}

export function requireAdmin(req: AuthRequest, res: Response, next: NextFunction): void {
  if (!req.auth || req.auth.role !== 'admin') {
    res.status(403).json({ error: 'Admin authentication required' });
    return;
  }
  next();
}
