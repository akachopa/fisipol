import { Role } from "@prisma/client";
import type { SessionUser } from "@/lib/rbac";

export function tenantWhere(user: SessionUser) {
  if (user.role === Role.SUPER_ADMIN) return {};
  if (!user.institutionId) {
    throw new Error("Akun belum terhubung ke institusi.");
  }
  return { institutionId: user.institutionId };
}

export function requireInstitutionId(user: SessionUser) {
  if (user.role === Role.SUPER_ADMIN && !user.institutionId) {
    throw new Error("Super admin perlu memilih institusi terlebih dahulu.");
  }
  if (!user.institutionId) {
    throw new Error("Akun belum terhubung ke institusi.");
  }
  return user.institutionId;
}

export function assertSameTenant(user: SessionUser, institutionId: string | null | undefined) {
  if (user.role === Role.SUPER_ADMIN) return;
  if (!institutionId || user.institutionId !== institutionId) {
    throw new Error("Data institusi lain tidak dapat diakses.");
  }
}
