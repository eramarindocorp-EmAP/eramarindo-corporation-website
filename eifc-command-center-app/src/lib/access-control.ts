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

type GoogleIdentity = {
  email_verified?: boolean;
  hd?: string;
};

function csvSet(value?: string): Set<string> {
  return new Set(
    (value ?? "")
      .split(",")
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean),
  );
}

function roleMap(): Record<string, EifcRole> {
  try {
    const parsed = JSON.parse(process.env.EIFC_RBAC_JSON ?? "{}") as Record<
      string,
      unknown
    >;
    const result: Record<string, EifcRole> = {};
    for (const [email, role] of Object.entries(parsed)) {
      const normalizedEmail = email.trim().toLowerCase();
      if (
        normalizedEmail &&
        typeof role === "string" &&
        EIFC_ROLES.includes(role as EifcRole)
      ) {
        result[normalizedEmail] = role as EifcRole;
      }
    }
    return result;
  } catch {
    return {};
  }
}

export function getConfiguredRole(email: string): EifcRole | null {
  return roleMap()[email.trim().toLowerCase()] ?? null;
}

export function isGoogleIdentityAllowed(
  email: string,
  profile?: GoogleIdentity,
): boolean {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || profile?.email_verified !== true) return false;

  // A role assignment is mandatory; allowlists alone never grant a session.
  if (!getConfiguredRole(normalizedEmail)) return false;

  const allowedEmails = csvSet(process.env.EIFC_ALLOWED_EMAILS);
  if (allowedEmails.has(normalizedEmail)) return true;

  const allowedDomains = csvSet(process.env.EIFC_ALLOWED_DOMAINS);
  const emailDomain = normalizedEmail.split("@")[1] ?? "";
  const hostedDomain = (profile?.hd ?? "").trim().toLowerCase();

  // Workspace domain access requires both the approved email suffix and Google's
  // hosted-domain claim. A public consumer gmail.com domain must not be configured.
  return Boolean(
    emailDomain &&
      allowedDomains.has(emailDomain) &&
      hostedDomain === emailDomain &&
      emailDomain !== "gmail.com",
  );
}

export function canViewSection(
  role: EifcRole,
  section: string,
): boolean {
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
  if (!allSections.includes(section)) return false;
  if (role === "chairman" || role === "executive" || role === "auditor") {
    return true;
  }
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
  return access[role].includes(section);
}
