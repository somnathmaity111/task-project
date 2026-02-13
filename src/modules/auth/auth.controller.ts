import { Request, Response } from 'express';
import { AuthService } from './auth.service';

export class AuthController {
  constructor(private readonly authService: AuthService = new AuthService()) {}

  nodeLogin(req: Request, res: Response): void {
    const { node_id, api_key } = req.body || {};
    if (!node_id || !api_key) {
      res.status(400).json({ error: 'node_id and api_key required' });
      return;
    }
    if (!this.authService.validateNodeCredentials(node_id, api_key)) {
      res.status(401).json({ error: 'Invalid node credentials' });
      return;
    }
    const token = this.authService.issueNodeToken(node_id);
    res.json({ token, node_id, expires_in: '24h' });
  }

  adminLogin(req: Request, res: Response): void {
    const { secret } = req.body || {};
    if (!this.authService.validateAdminSecret(secret ?? '')) {
      res.status(401).json({ error: 'Invalid admin secret' });
      return;
    }
    const token = this.authService.issueAdminToken();
    res.json({ token, expires_in: '1h' });
  }
}
