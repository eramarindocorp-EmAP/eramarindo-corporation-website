import { randomUUID } from "node:crypto";
import type { IncomingHttpHeaders } from "node:http";
import Fastify, { type FastifyInstance } from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import { authenticate } from "./auth.js";
import { config } from "./config.js";
import { appendAudit, pool, withProjectAccess } from "./db.js";
import { HttpError } from "./errors.js";
import { canTransition, isUuid, parseVersionTag } from "./policy.js";

const uuidSchema = {
  type: "string",
  pattern: "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$"
};

interface ProjectParams { projectId: string; workPackageId?: string }
interface ListQuery { page?: number; pageSize?: number }
interface RiskInput {
  code: string;
  title: string;
  category: "risk" | "issue" | "dependency" | "change";
  severity: "low" | "medium" | "high" | "critical";
  description: string;
  workPackageId?: string | null;
  procurementLotId?: string | null;
  ownerRole?: string;
  dueDate?: string | null;
}
interface WorkPackagePatch {
  status?: string;
  progressPercent?: number;
  ownerRole?: string;
  targetDate?: string | null;
  evidenceReference?: string;
  changeReason?: string;
}

const tenantHeaderSchema = {
  type: "object",
  required: ["x-tenant-id"],
  properties: { "x-tenant-id": uuidSchema },
  additionalProperties: true
};

function tenantFrom(headers: IncomingHttpHeaders): string {
  const value = headers["x-tenant-id"];
  if (typeof value !== "string" || !isUuid(value)) {
    throw new HttpError(400, "INVALID_TENANT", "A valid X-Tenant-ID header is required");
  }
  return value;
}

function projectSchema() {
  return {
    params: {
      type: "object",
      required: ["projectId"],
      properties: { projectId: uuidSchema },
      additionalProperties: false
    },
    headers: tenantHeaderSchema
  };
}

function projectAndWpSchema() {
  return {
    params: {
      type: "object",
      required: ["projectId", "workPackageId"],
      properties: { projectId: uuidSchema, workPackageId: uuidSchema },
      additionalProperties: false
    },
    headers: {
      ...tenantHeaderSchema,
      required: ["x-tenant-id"],
      properties: {
        "x-tenant-id": uuidSchema,
        "if-match": { type: "string", minLength: 1, maxLength: 80 }
      }
    }
  };
}

export function buildApp(): FastifyInstance {
  const app = Fastify({
    logger: {
      level: config.logLevel,
      redact: ["req.headers.authorization", "req.headers.cookie", "res.headers.set-cookie"]
    },
    bodyLimit: 1024 * 1024,
    trustProxy: false,
    genReqId: () => randomUUID()
  });

  app.register(helmet, {
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: "same-site" }
  });
  app.register(cors, {
    origin: config.allowedOrigins,
    methods: ["GET", "POST", "PATCH", "OPTIONS"],
    allowedHeaders: ["Authorization", "Content-Type", "X-Tenant-ID", "If-Match", "Idempotency-Key"],
    exposedHeaders: ["ETag", "X-Request-ID"],
    credentials: false,
    maxAge: 600
  });
  app.register(rateLimit, {
    max: config.rateLimitMax,
    timeWindow: config.rateLimitWindow,
    hook: "onRequest"
  });

  app.addHook("onSend", async (request, reply, payload) => {
    reply.header("Cache-Control", "no-store");
    reply.header("Pragma", "no-cache");
    reply.header("X-Request-ID", request.id);
    return payload;
  });

  app.get("/health/live", async () => ({ status: "alive" }));
  app.get("/health/ready", async (_request, reply) => {
    try {
      await pool.query("SELECT 1");
      return { status: "ready" };
    } catch {
      return reply.code(503).send({ status: "not_ready" });
    }
  });

  app.get<{ Params: ProjectParams }>("/v1/projects/:projectId/dashboard", {
    schema: projectSchema(),
    preHandler: authenticate
  }, async (request) => {
    const tenantId = tenantFrom(request.headers);
    return withProjectAccess(request.identity!, tenantId, request.params.projectId, "project:read", async (client, ctx) => {
      const result = await client.query(
        "SELECT (SELECT COUNT(*)::int FROM pmo.work_packages WHERE tenant_id=$1 AND project_id=$2) AS work_package_count, (SELECT COUNT(*)::int FROM pmo.risk_items WHERE tenant_id=$1 AND project_id=$2 AND status NOT IN ('closed','accepted')) AS open_risk_count, (SELECT COUNT(*)::int FROM pmo.milestones WHERE tenant_id=$1 AND project_id=$2 AND target_date<CURRENT_DATE AND status NOT IN ('accepted','cancelled')) AS milestone_overdue_count, (SELECT code || ':' || status FROM pmo.decision_gates WHERE tenant_id=$1 AND project_id=$2 ORDER BY created_at ASC LIMIT 1) AS gate_status",
        [ctx.tenantId, ctx.projectId]
      );
      const row = result.rows[0];
      return {
        projectId: ctx.projectId,
        workPackageCount: row.work_package_count,
        openRiskCount: row.open_risk_count,
        milestoneOverdueCount: row.milestone_overdue_count,
        gateStatus: row.gate_status,
        asOf: new Date().toISOString()
      };
    });
  });

  app.get<{ Params: ProjectParams; Querystring: ListQuery }>("/v1/projects/:projectId/work-packages", {
    schema: {
      ...projectSchema(),
      querystring: {
        type: "object",
        properties: {
          page: { type: "integer", minimum: 1, default: 1 },
          pageSize: { type: "integer", minimum: 1, maximum: 100, default: 25 }
        },
        additionalProperties: false
      }
    },
    preHandler: authenticate
  }, async (request) => {
    const tenantId = tenantFrom(request.headers);
    return withProjectAccess(request.identity!, tenantId, request.params.projectId, "work-package:read", async (client, ctx) => {
      const page = request.query.page ?? 1;
      const pageSize = request.query.pageSize ?? 25;
      const offset = (page - 1) * pageSize;
      const items = await client.query(
        "SELECT wp.id,wp.code,wp.title,wp.status,wp.progress_percent AS \"progressPercent\",wp.owner_role AS \"ownerRole\",wp.target_date AS \"targetDate\",wp.version,COUNT(e.id)::int AS \"evidenceCount\" FROM pmo.work_packages wp LEFT JOIN pmo.evidence_records e ON e.tenant_id=wp.tenant_id AND e.project_id=wp.project_id AND e.linked_entity_id=wp.id AND e.linked_entity_type='work_package' AND e.scan_status='approved' WHERE wp.tenant_id=$1 AND wp.project_id=$2 GROUP BY wp.id ORDER BY wp.code LIMIT $3 OFFSET $4",
        [ctx.tenantId, ctx.projectId, pageSize, offset]
      );
      const total = await client.query("SELECT COUNT(*)::int AS total FROM pmo.work_packages WHERE tenant_id=$1 AND project_id=$2", [ctx.tenantId, ctx.projectId]);
      return { items: items.rows, page, pageSize, total: total.rows[0].total };
    });
  });

  app.patch<{ Params: ProjectParams; Body: WorkPackagePatch }>("/v1/projects/:projectId/work-packages/:workPackageId", {
    schema: {
      ...projectAndWpSchema(),
      body: {
        type: "object",
        minProperties: 1,
        additionalProperties: false,
        properties: {
          status: { type: "string", enum: ["awaiting_authorization", "not_started", "in_progress", "submitted_for_review", "accepted", "on_hold", "closed"] },
          progressPercent: { type: "number", minimum: 0, maximum: 100 },
          ownerRole: { type: "string", maxLength: 80 },
          targetDate: { oneOf: [{ type: "string", format: "date" }, { type: "null" }] },
          evidenceReference: { type: "string", maxLength: 120 },
          changeReason: { type: "string", minLength: 10, maxLength: 1000 }
        }
      }
    },
    preHandler: authenticate
  }, async (request, reply) => {
    const tenantId = tenantFrom(request.headers);
    const expectedVersion = parseVersionTag(request.headers["if-match"]);
    if (expectedVersion === null) throw new HttpError(428, "IF_MATCH_REQUIRED", "A valid If-Match version is required");
    const workPackageId = request.params.workPackageId;
    if (!workPackageId) throw new HttpError(400, "INVALID_WORK_PACKAGE", "A work package ID is required");

    return withProjectAccess(request.identity!, tenantId, request.params.projectId, "work-package:update", async (client, ctx) => {
      const currentResult = await client.query(
        "SELECT id,code,title,status,progress_percent,owner_role,target_date,evidence_reference,version FROM pmo.work_packages WHERE tenant_id=$1 AND project_id=$2 AND id=$3 FOR UPDATE",
        [ctx.tenantId, ctx.projectId, workPackageId]
      );
      if (currentResult.rowCount !== 1) throw new HttpError(404, "WORK_PACKAGE_NOT_FOUND", "Work package not found");
      const current = currentResult.rows[0];
      if (Number(current.version) !== expectedVersion) throw new HttpError(412, "VERSION_MISMATCH", "Record version is stale; refresh before retrying");

      const body = request.body;
      const nextStatus = body.status ?? String(current.status);
      if (!canTransition(String(current.status), nextStatus)) {
        throw new HttpError(409, "INVALID_STATUS_TRANSITION", "The requested work package status transition is not allowed");
      }
      const lifecycleChanged = nextStatus !== current.status ||
        (body.progressPercent !== undefined && Number(body.progressPercent) !== Number(current.progress_percent));
      if (lifecycleChanged && !body.changeReason) {
        throw new HttpError(400, "CHANGE_REASON_REQUIRED", "A change reason is required for status or progress changes");
      }

      const updatedResult = await client.query(
        "UPDATE pmo.work_packages SET status=$1,progress_percent=$2,owner_role=$3,target_date=$4,evidence_reference=$5,version=version+1,updated_at=now() WHERE tenant_id=$6 AND project_id=$7 AND id=$8 AND version=$9 RETURNING id,code,title,status,progress_percent AS \"progressPercent\",owner_role AS \"ownerRole\",target_date AS \"targetDate\",evidence_reference AS \"evidenceReference\",version",
        [
          nextStatus,
          body.progressPercent ?? current.progress_percent,
          body.ownerRole ?? current.owner_role,
          body.targetDate === undefined ? current.target_date : body.targetDate,
          body.evidenceReference ?? current.evidence_reference,
          ctx.tenantId, ctx.projectId, workPackageId, expectedVersion
        ]
      );
      if (updatedResult.rowCount !== 1) throw new HttpError(412, "VERSION_MISMATCH", "Record version changed; refresh before retrying");
      const updated = updatedResult.rows[0];
      await appendAudit(client, ctx, request.id, "work_package.updated", "work_package", String(updated.id), current, updated, {
        changeReason: body.changeReason ?? "Non-lifecycle field update"
      });
      reply.header("ETag", '"' + String(updated.version) + '"');
      return updated;
    });
  });

  app.get<{ Params: ProjectParams; Querystring: ListQuery }>("/v1/projects/:projectId/risk-items", {
    schema: {
      ...projectSchema(),
      querystring: {
        type: "object",
        properties: {
          page: { type: "integer", minimum: 1, default: 1 },
          pageSize: { type: "integer", minimum: 1, maximum: 100, default: 25 }
        },
        additionalProperties: false
      }
    },
    preHandler: authenticate
  }, async (request) => {
    const tenantId = tenantFrom(request.headers);
    return withProjectAccess(request.identity!, tenantId, request.params.projectId, "risk:read", async (client, ctx) => {
      const page = request.query.page ?? 1;
      const pageSize = request.query.pageSize ?? 25;
      const offset = (page - 1) * pageSize;
      const items = await client.query(
        "SELECT id,code,title,category,severity,description,status,work_package_id AS \"workPackageId\",procurement_lot_id AS \"procurementLotId\",owner_role AS \"ownerRole\",due_date AS \"dueDate\",created_at AS \"createdAt\" FROM pmo.risk_items WHERE tenant_id=$1 AND project_id=$2 ORDER BY created_at DESC LIMIT $3 OFFSET $4",
        [ctx.tenantId, ctx.projectId, pageSize, offset]
      );
      const total = await client.query("SELECT COUNT(*)::int AS total FROM pmo.risk_items WHERE tenant_id=$1 AND project_id=$2", [ctx.tenantId, ctx.projectId]);
      return { items: items.rows, page, pageSize, total: total.rows[0].total };
    });
  });

  app.post<{ Params: ProjectParams; Body: RiskInput }>("/v1/projects/:projectId/risk-items", {
    schema: {
      ...projectSchema(),
      body: {
        type: "object",
        required: ["code", "title", "category", "severity", "description"],
        additionalProperties: false,
        properties: {
          code: { type: "string", minLength: 2, maxLength: 40 },
          title: { type: "string", minLength: 3, maxLength: 180 },
          category: { type: "string", enum: ["risk", "issue", "dependency", "change"] },
          severity: { type: "string", enum: ["low", "medium", "high", "critical"] },
          description: { type: "string", minLength: 10, maxLength: 3000 },
          workPackageId: { oneOf: [uuidSchema, { type: "null" }] },
          procurementLotId: { oneOf: [uuidSchema, { type: "null" }] },
          ownerRole: { type: "string", maxLength: 80 },
          dueDate: { oneOf: [{ type: "string", format: "date" }, { type: "null" }] }
        }
      }
    },
    preHandler: authenticate
  }, async (request, reply) => {
    const tenantId = tenantFrom(request.headers);
    return withProjectAccess(request.identity!, tenantId, request.params.projectId, "risk:create", async (client, ctx) => {
      const body = request.body;
      if (body.workPackageId) {
        const exists = await client.query("SELECT 1 FROM pmo.work_packages WHERE tenant_id=$1 AND project_id=$2 AND id=$3", [ctx.tenantId, ctx.projectId, body.workPackageId]);
        if (exists.rowCount !== 1) throw new HttpError(400, "INVALID_WORK_PACKAGE", "Linked work package is not in this project");
      }
      if (body.procurementLotId) {
        const exists = await client.query("SELECT 1 FROM pmo.procurement_lots WHERE tenant_id=$1 AND project_id=$2 AND id=$3", [ctx.tenantId, ctx.projectId, body.procurementLotId]);
        if (exists.rowCount !== 1) throw new HttpError(400, "INVALID_PROCUREMENT_LOT", "Linked procurement lot is not in this project");
      }
      const createdResult = await client.query(
        "INSERT INTO pmo.risk_items (tenant_id,project_id,code,title,category,severity,description,work_package_id,procurement_lot_id,owner_role,due_date,created_by) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING id,code,title,category,severity,description,status,work_package_id AS \"workPackageId\",procurement_lot_id AS \"procurementLotId\",owner_role AS \"ownerRole\",due_date AS \"dueDate\",created_at AS \"createdAt\"",
        [
          ctx.tenantId, ctx.projectId, body.code, body.title, body.category, body.severity,
          body.description, body.workPackageId ?? null, body.procurementLotId ?? null,
          body.ownerRole ?? null, body.dueDate ?? null, ctx.userId
        ]
      );
      const created = createdResult.rows[0];
      await appendAudit(client, ctx, request.id, "risk_item.created", "risk_item", String(created.id), null, created, {
        category: body.category, severity: body.severity
      });
      return reply.code(201).send(created);
    });
  });

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof HttpError) {
      return reply.code(error.statusCode).send({ code: error.code, message: error.message, requestId: request.id });
    }
    const validation = typeof error === "object" && error !== null && "validation" in error && Boolean((error as { validation?: unknown }).validation);
    if (validation) {
      return reply.code(400).send({ code: "VALIDATION_ERROR", message: "Request validation failed", requestId: request.id });
    }
    const errorName = error instanceof Error ? error.name : "UnknownError";
    const errorCode = typeof error === "object" && error !== null && "code" in error ? String((error as { code: unknown }).code) : undefined;
    request.log.error({ errorName, errorCode }, "Unhandled API error");
    return reply.code(500).send({ code: "INTERNAL_ERROR", message: "An unexpected error occurred", requestId: request.id });
  });

  return app;
}
