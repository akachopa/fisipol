"use server";

import { revalidatePath } from "next/cache";
import type { ResearchStage, SectionStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { assertSameTenant } from "@/lib/tenant";
import { logActivity } from "@/lib/activity";
import { RESEARCH_STAGES } from "@/lib/constants";

async function getScopedWorkspace(workspaceId: string) {
  const user = await requireUser();
  const workspace = await prisma.workspace.findUnique({
    where: { id: workspaceId },
    include: { research: true },
  });
  if (!workspace) throw new Error("Workspace tidak ditemukan.");
  assertSameTenant(user, workspace.institutionId);
  return { user, workspace };
}

export async function saveSection(workspaceId: string, stage: ResearchStage, content: string) {
  const { user, workspace } = await getScopedWorkspace(workspaceId);
  if (!workspace.research) throw new Error("Proyek penelitian belum dibuat.");

  await prisma.researchSection.update({
    where: { projectId_stage: { projectId: workspace.research.id, stage } },
    data: {
      content,
      status: content.trim() ? "DRAFT" : "EMPTY",
    },
  });

  const filled = await prisma.researchSection.count({
    where: { projectId: workspace.research.id, content: { not: "" } },
  });
  const progress = Math.round((filled / RESEARCH_STAGES.length) * 100);
  await prisma.workspace.update({ where: { id: workspaceId }, data: { progress } });

  await prisma.workspaceVersion.create({
    data: {
      workspaceId,
      label: `Autosave ${stage}`,
      snapshot: content.slice(0, 4000),
      createdById: user.id,
    },
  });

  await logActivity({
    userId: user.id,
    institutionId: workspace.institutionId,
    workspaceId,
    action: "research.section.saved",
    detail: stage,
  });

  revalidatePath(`/workspaces/${workspaceId}`);
  return { ok: true, progress };
}

export async function setSectionStatus(workspaceId: string, stage: ResearchStage, status: SectionStatus) {
  const { workspace } = await getScopedWorkspace(workspaceId);
  if (!workspace.research) throw new Error("Proyek penelitian belum dibuat.");
  await prisma.researchSection.update({
    where: { projectId_stage: { projectId: workspace.research.id, stage } },
    data: { status },
  });
  revalidatePath(`/workspaces/${workspaceId}`);
}

export async function addResearchQuestion(workspaceId: string, text: string, kind = "utama") {
  const { workspace } = await getScopedWorkspace(workspaceId);
  if (!workspace.research) throw new Error("Proyek penelitian belum dibuat.");
  await prisma.researchQuestion.create({
    data: { projectId: workspace.research.id, text, kind },
  });
  revalidatePath(`/workspaces/${workspaceId}`);
}

export async function addObjective(workspaceId: string, text: string) {
  const { workspace } = await getScopedWorkspace(workspaceId);
  if (!workspace.research) throw new Error("Proyek penelitian belum dibuat.");
  await prisma.researchObjective.create({ data: { projectId: workspace.research.id, text } });
  revalidatePath(`/workspaces/${workspaceId}`);
}

export async function addVariable(workspaceId: string, name: string, kind: string, definition?: string) {
  const { workspace } = await getScopedWorkspace(workspaceId);
  if (!workspace.research) throw new Error("Proyek penelitian belum dibuat.");
  await prisma.variable.create({
    data: { projectId: workspace.research.id, name, kind, definition },
  });
  revalidatePath(`/workspaces/${workspaceId}`);
}
