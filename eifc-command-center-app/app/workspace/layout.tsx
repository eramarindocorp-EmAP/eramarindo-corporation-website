import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/../auth";
import { CommandShell } from "@/components/command-shell";

export const dynamic = "force-dynamic";

export default async function WorkspaceLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await auth();

  // Fail closed: a truthy auth/session wrapper is not sufficient.
  if (!session?.user?.email || !session.user.role) {
    redirect("/login");
  }

  return (
    <CommandShell
      email={session.user.email}
      role={session.user.role}
    >
      {children}
    </CommandShell>
  );
}
