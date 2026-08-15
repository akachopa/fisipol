import type { Role } from "@prisma/client";
import { type DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: Role;
      institutionId: string | null;
      onboardingCompleted: boolean;
    } & DefaultSession["user"];
  }

  interface User {
    role: Role;
    institutionId: string | null;
    onboardingCompleted: boolean;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: Role;
    institutionId: string | null;
    onboardingCompleted: boolean;
  }
}
