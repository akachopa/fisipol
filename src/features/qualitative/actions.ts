"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { assertSameTenant } from "@/lib/tenant";

async function scope(workspaceId: string) {
  const user = await requireUser();
  const workspace = await prisma.workspace.findUnique({ where: { id: workspaceId } });
  if (!workspace) throw new Error("Workspace tidak ditemukan.");
  assertSameTenant(user, workspace.institutionId);
  return { user, workspace };
}

export async function createInterview(workspaceId: string, formData: FormData) {
  const { user } = await scope(workspaceId);
  await prisma.interview.create({
    data: {
      workspaceId,
      createdById: user.id,
      respondent: String(formData.get("respondent") || "Responden"),
      location: String(formData.get("location") || "") || null,
      interviewer: String(formData.get("interviewer") || user.name || "") || null,
      transcript: String(formData.get("transcript") || "") || null,
      notes: String(formData.get("notes") || "") || null,
      guide: String(formData.get("guide") || "") || null,
      consent: formData.get("consent") === "on",
      kind: String(formData.get("kind") || "wawancara"),
    },
  });
  revalidatePath(`/workspaces/${workspaceId}/interviews`);
}

export async function createCode(workspaceId: string, name: string, color?: string) {
  await scope(workspaceId);
  await prisma.qualCode.create({ data: { workspaceId, name, color: color || "#6366f1" } });
  revalidatePath(`/workspaces/${workspaceId}/qualitative`);
}

export async function createTheme(workspaceId: string, name: string) {
  await scope(workspaceId);
  await prisma.theme.create({ data: { workspaceId, name } });
  revalidatePath(`/workspaces/${workspaceId}/qualitative`);
}

export async function assignQuote(input: {
  workspaceId: string;
  text: string;
  codeId?: string;
  interviewId?: string;
  evidenceId?: string;
  speaker?: string;
}) {
  await scope(input.workspaceId);
  await prisma.quote.create({
    data: {
      text: input.text,
      codeId: input.codeId,
      interviewId: input.interviewId,
      evidenceId: input.evidenceId,
      speaker: input.speaker,
    },
  });
  revalidatePath(`/workspaces/${input.workspaceId}/qualitative`);
}

export async function createFinding(workspaceId: string, title: string, statement: string, themeId?: string) {
  await scope(workspaceId);
  await prisma.finding.create({
    data: { workspaceId, title, statement, themeId },
  });
  revalidatePath(`/workspaces/${workspaceId}`);
}
