"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { WorkspaceType, MemberRole, ResearchStage } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { requireInstitutionId, assertSameTenant } from "@/lib/tenant";
import { logActivity } from "@/lib/activity";
import { RESEARCH_STAGES } from "@/lib/constants";

const createSchema = z.object({
  title: z.string().min(4),
  description: z.string().optional(),
  type: z.enum(["RESEARCH", "POLICY", "SURVEY", "CASE", "CLASSROOM"]),
  issueId: z.string().optional(),
});

export async function createWorkspace(formData: FormData) {
  const user = await requireUser();
  const institutionId = requireInstitutionId(user);
  const parsed = createSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    type: formData.get("type"),
    issueId: formData.get("issueId") || undefined,
  });
  if (!parsed.success) return { error: "Judul workspace minimal 4 karakter." };

  const workspace = await prisma.workspace.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      type: parsed.data.type as WorkspaceType,
      issueId: parsed.data.issueId,
      institutionId,
      createdById: user.id,
      members: { create: { userId: user.id, role: MemberRole.OWNER } },
    },
  });

  if (parsed.data.type === "RESEARCH") {
    const project = await prisma.researchProject.create({
      data: { workspaceId: workspace.id, topic: parsed.data.title },
    });
    await prisma.researchSection.createMany({
      data: RESEARCH_STAGES.map((stage) => ({
        projectId: project.id,
        stage: stage.key as ResearchStage,
        title: stage.label,
        guidance: stage.prompt,
        example: stage.example,
      })),
    });
  }

  if (parsed.data.type === "POLICY") {
    await prisma.policyAnalysis.create({
      data: {
        workspaceId: workspace.id,
        issueTitle: parsed.data.title,
        nodes: {
          create: [
            { kind: "EFFECT", label: "Dampak yang terlihat", x: 220, y: 40 },
            { kind: "PROBLEM", label: "Masalah utama", x: 220, y: 180 },
            { kind: "CAUSE", label: "Akar masalah", x: 220, y: 320 },
          ],
        },
      },
    });
  }

  if (parsed.data.type === "CLASSROOM") {
    await prisma.classroom.create({
      data: {
        institutionId,
        workspaceId: workspace.id,
        name: parsed.data.title,
        lecturerId: user.id,
        inviteCode: Math.random().toString(36).slice(2, 8).toUpperCase(),
      },
    });
  }

  if (parsed.data.type === "SURVEY") {
    await prisma.survey.create({
      data: {
        institutionId,
        workspaceId: workspace.id,
        title: parsed.data.title,
        slug: `${workspace.id.slice(0, 8)}-survey`,
        createdById: user.id,
      },
    });
  }

  await logActivity({
    userId: user.id,
    institutionId,
    workspaceId: workspace.id,
    action: "workspace.created",
    detail: workspace.title,
  });

  revalidatePath("/workspaces");
  redirect(`/workspaces/${workspace.id}`);
}

export async function inviteMember(workspaceId: string, email: string) {
  const user = await requireUser();
  const workspace = await prisma.workspace.findUnique({ where: { id: workspaceId } });
  if (!workspace) return { error: "Workspace tidak ditemukan." };
  assertSameTenant(user, workspace.institutionId);

  const member = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!member || member.institutionId !== workspace.institutionId) {
    return { error: "Pengguna tidak ditemukan di institusi yang sama." };
  }

  await prisma.workspaceMember.upsert({
    where: { workspaceId_userId: { workspaceId, userId: member.id } },
    update: {},
    create: { workspaceId, userId: member.id, role: MemberRole.EDITOR },
  });
  revalidatePath(`/workspaces/${workspaceId}`);
  return { ok: true };
}

export async function addComment(workspaceId: string, targetType: string, targetId: string, body: string) {
  const user = await requireUser();
  const workspace = await prisma.workspace.findUnique({ where: { id: workspaceId } });
  if (!workspace) return { error: "Workspace tidak ditemukan." };
  assertSameTenant(user, workspace.institutionId);
  await prisma.comment.create({
    data: { workspaceId, userId: user.id, targetType, targetId, body },
  });
  revalidatePath(`/workspaces/${workspaceId}`);
  return { ok: true };
}
