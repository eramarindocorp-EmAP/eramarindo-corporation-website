import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const required = [
    "AUTH_SECRET",
    "AUTH_GOOGLE_ID",
    "AUTH_GOOGLE_SECRET",
    "EIFC_ALLOWED_EMAILS",
    "EIFC_RBAC_JSON",
  ];
  const configured = required.every((key) => Boolean(process.env[key]?.trim()));
  return NextResponse.json(
    {
      application: "EIFC Executive Command Center",
      mode: "institutional-readiness",
      authConfiguration: configured ? "configured" : "not-configured",
      dataSources: "not-connected",
      confidentialDataLoaded: false,
      productionAuthorised: false,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
