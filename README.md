# Node-Assigned Distributed Task System

Only the assigned node can execute and update a task. Main server: Node, Express, Prisma, PostgreSQL. Workers authenticate with JWT and fetch/update only their assigned tasks.

## Stack

Node.js, Express, Prisma, PostgreSQL (Docker or local), JWT.

## Schema

- Node: id, nodeId (unique), name, apiKeyHash, timestamps.
- Task: id, taskId (unique), taskType, taskDetails (JSON), assignedNodeId, status, version, startedAt, completedAt, timeoutAt, timestamps.

## API

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api/auth/node | - | Body: node_id, api_key. Returns node JWT. |
| POST | /api/auth/admin | - | Body: secret. Returns admin JWT. |
| POST | /api/tasks | Admin | Create task. assigned_node_id required. |
| GET | /api/tasks | Node | List tasks for requesting node. Optional ?status= |
| GET | /api/tasks/:taskId | Node | Get task (only if assigned to node). |
| PATCH | /api/tasks/:taskId/status | Node | status: in_progress \| completed \| failed. Idempotent, no regression. |
| PATCH | /api/admin/tasks/:taskId/reassign | Admin | Body: new_assigned_node_id. |
| GET | /api/admin/tasks/timeout | Admin | List in_progress tasks past timeout_at. |
| GET | /health | - | Health check. |

## Setup

1. Start PostgreSQL (Docker: `docker-compose up -d`). Default port in compose: 6543. For local Postgres use port 5432.
2. Copy `.env.example` to `.env`. Set DATABASE_URL (e.g. `postgresql://taskuser:taskpass@localhost:6543/taskdb` for Docker), JWT_SECRET, ADMIN_SECRET, NODE_API_KEYS (e.g. `node-1:secret1,node-2:secret2`).
3. `npm install`, `npx prisma generate`, `npx prisma migrate deploy`, `npm run dev`.
4. Server: http://localhost:3000 (or PORT in .env).

## Test flow

1. POST /api/auth/admin with {"secret":"your-admin-secret"} -> token.
2. POST /api/tasks with Authorization: Bearer &lt;token&gt;, body: task_id, task_type, task_details, assigned_node_id, status (optional).
3. POST /api/auth/node with {"node_id":"node-1","api_key":"secret1"} -> node token.
4. GET /api/tasks with Authorization: Bearer &lt;node_token&gt;.
5. PATCH /api/tasks/:taskId/status with {"status":"in_progress"} then {"status":"completed"} or {"status":"failed"}.
6. GET /api/admin/tasks/timeout (admin). PATCH /api/admin/tasks/:taskId/reassign with {"new_assigned_node_id":"node-2"}.

## Postman

Import `postman/Node-Assigned-Task-System.postman_collection.json`. Variables: base_url, admin_token, node_token, task_id. Run Admin Login and Node Login first; tokens are stored automatically.

## Consistency

Status: pending -> in_progress | completed | failed; in_progress -> completed | failed. No backward transitions. Same status in PATCH is idempotent (no write).

## Failover

Tasks stay assigned until admin reassigns. Use GET /api/admin/tasks/timeout then PATCH .../reassign.
