import { config } from '../../config';
import { signNodeToken, signAdminToken } from '../../auth';

export class AuthService {
  validateNodeCredentials(nodeId: string, apiKey: string): boolean {
    return config.validateNodeCredentials(nodeId, apiKey);
  }

  validateAdminSecret(secret: string): boolean {
    return secret === config.adminSecret;
  }

  issueNodeToken(nodeId: string): string {
    return signNodeToken(nodeId);
  }

  issueAdminToken(): string {
    return signAdminToken();
  }
}
