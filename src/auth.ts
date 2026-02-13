import jwt from 'jsonwebtoken';
import { config } from './config';
import type { JwtPayload } from './types';

export function signNodeToken(nodeId: string): string {
  return jwt.sign(
    { sub: nodeId, role: 'node' } as JwtPayload,
    config.jwtSecret,
    { expiresIn: '24h' }
  );
}

export function signAdminToken(): string {
  return jwt.sign(
    { sub: 'admin', role: 'admin' } as JwtPayload,
    config.jwtSecret,
    { expiresIn: '1h' }
  );
}

export function verifyToken(token: string): JwtPayload {
  const decoded = jwt.verify(token, config.jwtSecret) as JwtPayload;
  return decoded;
}
