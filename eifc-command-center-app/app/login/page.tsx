import { auth } from "@/../auth";
import { redirect } from "next/navigation";
import { signInWithGoogle } from "./actions";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const session = await auth();
  if (session?.user?.email && session.user.role) redirect("/workspace");

  const ready = Boolean(
    process.env.AUTH_SECRET &&
      process.env.AUTH_GOOGLE_ID &&
      process.env.AUTH_GOOGLE_SECRET &&
      process.env.EIFC_ALLOWED_EMAILS &&
      process.env.EIFC_RBAC_JSON,
  );

  return (
    <main className="login-screen">
      <section className="login-card">
        <img
          className="login-logo"
          src="https://eramarindocorp-emap.github.io/eramarindo-corporation-website/assets/emap-official-logo.jpg"
          alt="Eramarindo Corporation"
        />
        <p className="eyebrow">ERAMARINDO CORPORATION · PRIVATE WORKSPACE</p>
        <h1>EIFC Executive Command Center</h1>
        <p className="muted">
          A controlled workspace for institutional readiness, regulatory
          monitoring, governance, risk and executive reporting.
        </p>
        <div className="notice">
          This application is not open to public registration. Access requires
          an approved, verified Google identity and a server-side role
          assignment.
        </div>
        {ready ? (
          <form action={signInWithGoogle}>
            <button className="primary-button" type="submit">
              Continue with Google Workspace
            </button>
          </form>
        ) : (
          <div className="blocked-state">
            <strong>Authentication is not configured.</strong>
            <span>
              The authorised Google OAuth credentials, approved email allowlist
              and role map must be configured in the private server runtime
              before sign-in can be enabled.
            </span>
          </div>
        )}
        <p className="fine-print">
          No data is displayed until an authenticated session and approved
          data source are available. Do not use this page as evidence of
          production security approval.
        </p>
      </section>
    </main>
  );
}
