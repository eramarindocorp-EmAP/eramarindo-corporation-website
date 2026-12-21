export const APP_ROLES = [
  "platform_admin", "project_director", "pmo_manager", "work_package_owner",
  "procurement_legal_hse", "independent_reviewer", "auditor", "viewer"
] as const;

export type AppRole = typeof APP_ROLES[number];

const permissions: Record<string, readonly string[]> = {
  "project:read": APP_ROLES,
  "work-package:read": APP_ROLES,
  "risk:read": APP_ROLES,
  "audit:read": ["platform_admin", "project_director", "pmo_manager", "auditor"],
  "work-package:update": ["project_director", "pmo_manager"],
  "risk:create": ["project_director", "pmo_manager", "work_package_owner", "procurement_legal_hse"],
  "gate:decide": ["project_director"],
  "evidence:read": ["project_director", "pmo_manager", "work_package_owner", "procurement_legal_hse", "independent_reviewer", "auditor"]
};

export function roleAllows(role: string, permission: string): boolean {
  return permissions[permission]?.includes(role) ?? false;
}

const transitions: Record<string, readonly string[]> = {
  awaiting_authorization: ["not_started", "on_hold"],
  not_started: ["in_progress", "on_hold"],
  in_progress: ["submitted_for_review", "on_hold"],
  submitted_for_review: ["accepted", "in_progress", "on_hold"],
  accepted: ["closed"],
  on_hold: ["not_started", "in_progress"],
  closed: []
};

export function canTransition(from: string, to: string): boolean {
  if (from === to) return true;
  return transitions[from]?.includes(to) ?? false;
}

export function parseVersionTag(value: unknown): number | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim().replace(/^W\//, "").replace(/^"|"$/g, "");
  if (!/^[1-9][0-9]*$/.test(normalized)) return null;
  const parsed = Number(normalized);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

export function isUuid(value: unknown): value is string {
  return typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}
