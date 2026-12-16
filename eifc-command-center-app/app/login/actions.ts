"use server";

import { signIn } from "@/../auth";
import { isAuthConfigurationReady } from "@/lib/access-control";
import { redirect } from "next/navigation";

export async function signInWithGoogle() {
  if (!isAuthConfigurationReady()) redirect("/login?auth=not-configured");
  await signIn("google", { redirectTo: "/workspace" });
}
