"use server";

import { revalidatePath } from "next/cache";
import { EvidenceType, Reliability } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { assertSameTenant, requireInstitutionId } from "@/lib/tenant";
import { logActivity } from "@/lib/activity";

export async function createEvidence(formData: FormData) {
  const user = await requireUser();
  const institutionId = requireInstitutionId(user);
  const workspaceId = String(formData.get("workspaceId") || "") || null;

  if (workspaceId) {
    const workspace = await prisma.workspace.findUnique({ where: { id: workspaceId } });
    if (!workspace) return { error: "Workspace tidak ditemukan." };
    assertSameTenant(user, workspace.institutionId);
  }

  const evidence = await prisma.evidence.create({
    data: {
      institutionId,
      workspaceId,
      title: String(formData.get("title") || "Tanpa judul"),
      type: (String(formData.get("type") || "NOTE") as EvidenceType),
      source: String(formData.get("source") || "") || null,
      author: String(formData.get("author") || "") || null,
      year: formData.get("year") ? Number(formData.get("year")) : null,
      url: String(formData.get("url") || "") || null,
      description: String(formData.get("description") || "") || null,
      tags: String(formData.get("tags") || "[]"),
      reliability: (String(formData.get("reliability") || "UNVERIFIED") as Reliability),
      relevantTo: String(formData.get("relevantTo") || "") || null,
      citation: String(formData.get("citation") || "") || null,
      createdById: user.id,
    },
  });

  await logActivity({
    userId: user.id,
    institutionId,
    workspaceId,
    action: "evidence.added",
    detail: evidence.title,
  });

  if (workspaceId) revalidatePath(`/workspaces/${workspaceId}`);
  revalidatePath("/documents");
  return { ok: true, id: evidence.id };
}

export async function linkEvidence(evidenceId: string, targetType: string, targetId: string) {
  const user = await requireUser();
  const evidence = await prisma.evidence.findUnique({ where: { id: evidenceId } });
  if (!evidence) return { error: "Evidence tidak ditemukan." };
  assertSameTenant(user, evidence.institutionId);
  await prisma.evidenceLink.create({ data: { evidenceId, targetType, targetId } });
  return { ok: true };
}
