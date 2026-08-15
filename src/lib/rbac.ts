import { Role } from "@prisma/client";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export type SessionUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  role: Role;
  institutionId: string | null;
  onboardingCompleted: boolean;
};

const PERMISSIONS: Record<string, Role[]> = {
  "platform.manage": [Role.SUPER_ADMIN],
  "institution.manage": [Role.SUPER_ADMIN, Role.INSTITUTION_ADMIN],
  "workspace.create": [
    Role.SUPER_ADMIN,
    Role.INSTITUTION_ADMIN,
    Role.LECTURER,
    Role.RESEARCHER,
    Role.PRACTITIONER,
    Role.STUDENT,
  ],
  "classroom.create": [Role.SUPER_ADMIN, Role.INSTITUTION_ADMIN, Role.LECTURER],
  "survey.publish": [
    Role.SUPER_ADMIN,
    Role.INSTITUTION_ADMIN,
    Role.LECTURER,
    Role.RESEARCHER,
    Role.PRACTITIONER,
  ],
  "assignment.grade": [Role.SUPER_ADMIN, Role.INSTITUTION_ADMIN, Role.LECTURER],
  "policy.manage": [
    Role.SUPER_ADMIN,
    Role.INSTITUTION_ADMIN,
    Role.LECTURER,
    Role.RESEARCHER,
    Role.PRACTITIONER,
  ],
};

export function can(role: Role, permission: keyof typeof PERMISSIONS) {
  return PERMISSIONS[permission]?.includes(role) ?? false;
}

export async function requireUser(): Promise<SessionUser> {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return session.user as SessionUser;
}

export async function requirePermission(permission: keyof typeof PERMISSIONS) {
  const user = await requireUser();
  if (!can(user.role, permission)) {
    throw new Error("Anda tidak memiliki izin untuk tindakan ini.");
  }
  return user;
}

export function assertRole(user: SessionUser, roles: Role[]) {
  if (!roles.includes(user.role) && user.role !== Role.SUPER_ADMIN) {
    throw new Error("Peran Anda tidak diizinkan untuk tindakan ini.");
  }
}
