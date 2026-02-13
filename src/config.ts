import dotenv from 'dotenv';

dotenv.config();

const NODE_KEYS_RAW = process.env.NODE_API_KEYS || '';
const nodeKeysMap = new Map<string, string>();
for (const pair of NODE_KEYS_RAW.split(',')) {
  const [nodeId, key] = pair.trim().split(':').map((s) => s.trim());
  if (nodeId && key) nodeKeysMap.set(nodeId, key);
}

export const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  jwtSecret: process.env.JWT_SECRET || 'change-me-in-production',
  adminSecret: process.env.ADMIN_SECRET || 'admin-secret',
  taskTimeoutMinutes: parseInt(process.env.TASK_TIMEOUT_MINUTES || '30', 10),
  validateNodeCredentials(nodeId: string, apiKey: string): boolean {
    const expected = nodeKeysMap.get(nodeId);
    return !!expected && expected === apiKey;
  },
};
