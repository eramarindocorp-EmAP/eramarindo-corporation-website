import type { DefaultSession } from "next-auth";
import type { EifcRole } from "@/lib/access-control";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      role: EifcRole | null;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    eifcRole?: EifcRole | null;
  }
}
