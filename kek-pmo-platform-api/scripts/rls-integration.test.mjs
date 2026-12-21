import test from "node:test";
import assert from "node:assert/strict";
import pg from "pg";

const { Client } = pg;
const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required for RLS integration tests");

const tenantA = "11111111-1111-4111-8111-111111111111";
const tenantB = "22222222-2222-4222-8222-222222222222";
const projectA = "aaaa1111-1111-4111-8111-111111111111";
const projectB = "bbbb2222-2222-4222-8222-222222222222";
const userA = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const workPackageA = "aaaa3333-3333-4333-8333-333333333333";

async function withTenant(tenantId, operation) {
  const client = new Client({ connectionString });
  await client.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT set_config('app.tenant_id',$1,true)", [tenantId]);
    const result = await operation(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    await client.end();
  }
}

test("runtime database role has no superuser or BYPASSRLS privileges", async () => {
  const result = await withTenant(tenantA, client =>
    client.query("SELECT rolsuper, rolbypassrls FROM pg_roles WHERE rolname=current_user")
  );
  assert.equal(result.rows.length, 1);
  assert.equal(result.rows[0].rolsuper, false);
  assert.equal(result.rows[0].rolbypassrls, false);
});

test("RLS filters projects and memberships to the selected tenant", async () => {
  const result = await withTenant(tenantA, async client => {
    const projects = await client.query("SELECT id FROM pmo.projects ORDER BY id");
    const memberships = await client.query("SELECT tenant_id FROM pmo.tenant_memberships");
    return { projects: projects.rows, memberships: memberships.rows };
  });
  assert.deepEqual(result.projects.map(row => row.id), [projectA]);
  assert.deepEqual(result.memberships.map(row => row.tenant_id), [tenantA]);
});

test("changing project ID cannot read another tenant's project", async () => {
  const result = await withTenant(tenantA, client =>
    client.query("SELECT id FROM pmo.projects WHERE id=$1", [projectB])
  );
  assert.equal(result.rowCount, 0);
});

test("approved work package columns can update but tenant ownership cannot change", async () => {
  const progress = await withTenant(tenantA, client =>
    client.query("UPDATE pmo.work_packages SET progress_percent=15, version=version+1, updated_at=now() WHERE tenant_id=$1 AND project_id=$2 AND id=$3 RETURNING progress_percent", [tenantA,projectA,workPackageA])
  );
  assert.equal(Number(progress.rows[0].progress_percent), 15);

  await assert.rejects(
    withTenant(tenantA, client =>
      client.query("UPDATE pmo.work_packages SET tenant_id=$1 WHERE id=$2", [tenantB,workPackageA])
    ),
    error => error && error.code === "42501"
  );
});

test("runtime role may append audit but cannot update or delete audit records", async () => {
  const inserted = await withTenant(tenantA, client =>
    client.query(
      "INSERT INTO pmo.audit_events (tenant_id,project_id,actor_id,actor_role,action,entity_type,entity_id,outcome,request_id) VALUES ($1,$2,$3,'viewer','ci.rls.test','test',$4,'success','ci-rls-audit-001') RETURNING id",
      [tenantA,projectA,userA,workPackageA]
    )
  );
  assert.equal(inserted.rowCount, 1);
  await assert.rejects(
    withTenant(tenantA, client => client.query("UPDATE pmo.audit_events SET action='tampered' WHERE request_id='ci-rls-audit-001'")),
    error => error && error.code === "42501"
  );
  await assert.rejects(
    withTenant(tenantA, client => client.query("DELETE FROM pmo.audit_events WHERE request_id='ci-rls-audit-001'")),
    error => error && error.code === "42501"
  );
});

test("restricted financial commitments are not readable by API runtime role", async () => {
  await assert.rejects(
    withTenant(tenantA, client => client.query("SELECT * FROM pmo.restricted_financial_commitments")),
    error => error && error.code === "42501"
  );
});
