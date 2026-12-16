export const EIFC_ROLES = [
  "chairman",
  "executive",
  "finance",
  "investment",
  "legal",
  "compliance",
  "risk",
  "operations",
  "auditor",
  "viewer",
] as const;

export type EifcRole = (typeof EIFC_ROLES)[number];

const allSections = [
  "overview",
  "regulatory",
  "risk",
  "governance",
  "capital",
  "portfolio",
  "workstreams",
  "reports",
];

const access: Record<EifcRole, string[]> = {
  chairman: allSections,
  executive: allSections,
  finance: ["overview", "capital", "portfolio", "workstreams", "reports"],
  investment: ["overview", "capital", "portfolio", "workstreams", "reports"],
  legal: ["overview", "regulatory", "governance", "workstreams", "reports"],
  compliance: ["overview", "regulatory", "risk", "governance", "workstreams", "reports"],
  risk: ["overview", "regulatory", "risk", "governance", "portfolio", "reports"],
  operations: ["overview", "governance", "portfolio", "workstreams", "reports"],
  auditor: allSections,
  viewer: ["overview", "regulatory", "governance", "reports"],
};

export function canViewSection(role: EifcRole, section: string): boolean {
  return allSections.includes(section) && access[role].includes(section);
}
