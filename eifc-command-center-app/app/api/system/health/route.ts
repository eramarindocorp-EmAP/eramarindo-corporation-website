import { NextResponse } from "next/server";
import { auth } from "@/../auth";
import { isAuthConfigurationReady } from "@/lib/access-control";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isAuthConfigurationReady()) {
    return NextResponse.json(
      { status: "unavailable", message: "Authentication is not configured." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  const session = await auth();
  if (!session?.user?.email || !session.user.role) {
    return NextResponse.json(
      { status: "unauthenticated" },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  return NextResponse.json(
    {
      application: "EIFC Executive Command Center",
      mode: "institutional-readiness",
      authentication: "configured",
      dataSources: "not-connected",
      confidentialDataLoaded: false,
      productionAuthorised: false,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
