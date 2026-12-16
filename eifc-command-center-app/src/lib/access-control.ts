import { EIFC_ROLES, type EifcRole } from "@/lib/permissions";

export { EIFC_ROLES } from "@/lib/permissions";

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

export function isAuthConfigurationReady(): boolean {
  const secret = process.env.AUTH_SECRET ?? "";
  const clientId = process.env.AUTH_GOOGLE_ID ?? "";
  const clientSecret = process.env.AUTH_GOOGLE_SECRET ?? "";
  const exactEmails = csvSet(process.env.EIFC_ALLOWED_EMAILS);
  const allowedDomains = csvSet(process.env.EIFC_ALLOWED_DOMAINS);
  const roles = roleMap();

  if (secret.length < 32 || !clientId || !clientSecret) return false;
  if (!exactEmails.size && !allowedDomains.size) return false;
  if (!Object.keys(roles).length) return false;

  return Object.keys(roles).some((email) => {
    const domain = email.split("@")[1] ?? "";
    return (
      exactEmails.has(email) ||
      (domain !== "gmail.com" && allowedDomains.has(domain))
    );
  });
}

export function isGoogleIdentityAllowed(
  email: string,
  profile?: GoogleIdentity,
): boolean {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || profile?.email_verified !== true) return false;

  // A valid role assignment is mandatory; allowlists alone never grant a session.
  if (!getConfiguredRole(normalizedEmail)) return false;

  const allowedEmails = csvSet(process.env.EIFC_ALLOWED_EMAILS);
  if (allowedEmails.has(normalizedEmail)) return true;

  const allowedDomains = csvSet(process.env.EIFC_ALLOWED_DOMAINS);
  const emailDomain = normalizedEmail.split("@")[1] ?? "";
  const hostedDomain = (profile?.hd ?? "").trim().toLowerCase();

  // Workspace domain access requires both an approved email suffix and Google's
  // hosted-domain claim. A public consumer gmail.com domain must not be configured.
  return Boolean(
    emailDomain &&
      allowedDomains.has(emailDomain) &&
      hostedDomain === emailDomain &&
      emailDomain !== "gmail.com",
  );
}
