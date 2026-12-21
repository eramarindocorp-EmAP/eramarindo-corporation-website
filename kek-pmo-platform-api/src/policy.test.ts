import test from "node:test";
import assert from "node:assert/strict";
import { canTransition, isUuid, parseVersionTag, roleAllows } from "./policy.js";

test("role permissions enforce least privilege", () => {
  assert.equal(roleAllows("viewer", "project:read"), true);
  assert.equal(roleAllows("viewer", "work-package:update"), false);
  assert.equal(roleAllows("auditor", "audit:read"), true);
  assert.equal(roleAllows("work_package_owner", "gate:decide"), false);
  assert.equal(roleAllows("unknown_role", "project:read"), false);
});

test("work package status transitions reject invalid jumps", () => {
  assert.equal(canTransition("awaiting_authorization", "not_started"), true);
  assert.equal(canTransition("in_progress", "submitted_for_review"), true);
  assert.equal(canTransition("in_progress", "accepted"), false);
  assert.equal(canTransition("closed", "in_progress"), false);
  assert.equal(canTransition("accepted", "accepted"), true);
});

test("If-Match parser rejects malformed and unsafe versions", () => {
  assert.equal(parseVersionTag('"3"'), 3);
  assert.equal(parseVersionTag("W/3"), 3);
  assert.equal(parseVersionTag("0"), null);
  assert.equal(parseVersionTag("x3"), null);
  assert.equal(parseVersionTag(String(Number.MAX_SAFE_INTEGER + 1)), null);
});

test("UUID parser requires canonical UUID form", () => {
  assert.equal(isUuid("c17f7f7e-6a59-4b2e-8bc7-4fbce6e8dc60"), true);
  assert.equal(isUuid("not-a-uuid"), false);
  assert.equal(isUuid(undefined), false);
});
