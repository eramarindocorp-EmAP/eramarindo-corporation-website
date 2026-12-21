import { createHash } from "node:crypto";
import { Pool, type PoolClient } from "pg";
import { config } from "./config.js";
import { HttpError } from "./errors.js";
import { isUuid, roleAllows, type AppRole } from "./policy.js";
import type { AuthIdentity } from "./auth.js";

export const pool = new Pool({
  connectionString: config.databaseUrl,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
  statement_timeout: 15000,
  query_timeout: 20000,
  ...(config.databaseSsl ? { ssl: { rejectUnauthorized: true } } : {}),
  application_name: "eramarindo-kek-pmo-api"
});

pool.on("error", (error) => {
  console.error("Unexpected idle PostgreSQL client error", {
    name: error.name,
    code: (error as NodeJS.ErrnoException).code
  });
});

export interface ProjectContext {
  tenantId: string;
  projectId: string;
  userId: string;
  role: AppRole;
}

export function digest(value: unknown): string {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

export async function appendAudit(
  client: PoolClient,
  context: ProjectContext,
  requestId: string,
  action: string,
  entityType: string,
  entityId: string | null,
  before: unknown,
  after: unknown,
  metadata: Record<string, unknown> = {}
): Promise<void> {
  await client.query(
    "INSERT INTO pmo.audit_events (tenant_id,project_id,actor_id,actor_role,action,entity_type,entity_id,outcome,request_id,before_digest,after_digest,redacted_metadata) VALUES ($1,$2,$3,$4,$5,$6,$7,'success',$8,$9,$10,$11::jsonb)",
    [
      context.tenantId, context.projectId, context.userId, context.role, action,
      entityType, entityId, requestId,
      before === null ? null : digest(before),
      after === null ? null : digest(after),
      JSON.stringify(metadata)
    ]
  );
}

export async function withProjectAccess<T>(
  identity: AuthIdentity,
  tenantId: string,
  projectId: string,
  permission: string,
  operation: (client: PoolClient, context: ProjectContext) => Promise<T>
): Promise<T> {
  if (!isUuid(tenantId) || !isUuid(projectId)) {
    throw new HttpError(400, "INVALID_SCOPE", "Tenant and project IDs must be UUIDs");
  }
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    // Tenant header is untrusted: it only establishes a tentative, transaction-local RLS scope.
    // Signed issuer+subject must still have active membership and project in this tenant.
    await client.query("SELECT set_config('app.tenant_id', $1, true)", [tenantId]);
    const membership = await client.query(
      "SELECT u.id AS user_id, m.role, p.id AS project_id FROM pmo.tenant_memberships m JOIN pmo.app_users u ON u.id=m.user_id JOIN pmo.projects p ON p.tenant_id=m.tenant_id WHERE m.tenant_id=$1 AND u.oidc_issuer=$2 AND u.oidc_subject=$3 AND u.status='active' AND m.status='active' AND p.id=$4 LIMIT 1",
      [tenantId, identity.issuer, identity.subject, projectId]
    );
    if (membership.rowCount !== 1) {
      throw new HttpError(404, "PROJECT_NOT_FOUND", "Project is not available in the requested workspace");
    }
    const context: ProjectContext = {
      tenantId,
      projectId,
      userId: membership.rows[0].user_id as string,
      role: membership.rows[0].role as AppRole
    };
    if (!roleAllows(context.role, permission)) {
      throw new HttpError(403, "FORBIDDEN", "Insufficient project permission");
    }
    const result = await operation(client, context);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}
