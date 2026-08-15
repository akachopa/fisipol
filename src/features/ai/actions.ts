"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { assertSameTenant } from "@/lib/tenant";
import { aiService } from "@/services/ai";
import { notify } from "@/lib/activity";

export async function askAI(input: {
  workspaceId?: string;
  conversationId?: string;
  prompt: string;
  kind?: string;
  targetStage?: string;
}) {
  const user = await requireUser();
  if (input.workspaceId) {
    const workspace = await prisma.workspace.findUnique({ where: { id: input.workspaceId } });
    if (!workspace) throw new Error("Workspace tidak ditemukan.");
    assertSameTenant(user, workspace.institutionId);
  }

  let conversationId = input.conversationId;
  if (!conversationId) {
    const conversation = await prisma.aIConversation.create({
      data: {
        userId: user.id,
        workspaceId: input.workspaceId,
        title: input.kind || "Asisten Riset",
      },
    });
    conversationId = conversation.id;
  }

  await prisma.aIMessage.create({
    data: { conversationId, role: "user", content: input.prompt },
  });

  const result = await aiService.chat({
    prompt: input.prompt,
    workspaceId: input.workspaceId,
  });

  await prisma.aIMessage.create({
    data: { conversationId, role: "assistant", content: result.text },
  });

  const action = await prisma.aIAction.create({
    data: {
      conversationId,
      kind: input.kind || "chat",
      prompt: input.prompt,
      output: result.text,
      targetStage: input.targetStage,
    },
  });

  await notify({
    userId: user.id,
    type: "AI_COMPLETE",
    title: "Saran AI siap ditinjau",
    body: "Ada usulan baru dari thinking partner. Tinjau sebelum menerima.",
    href: input.workspaceId ? `/workspaces/${input.workspaceId}` : "/dashboard",
  });

  if (input.workspaceId) revalidatePath(`/workspaces/${input.workspaceId}`);
  return { conversationId, actionId: action.id, text: result.text, provider: result.provider };
}

export async function resolveAIAction(actionId: string, status: "ACCEPTED" | "REJECTED" | "EDITED", edited?: string) {
  await requireUser();
  const action = await prisma.aIAction.update({
    where: { id: actionId },
    data: { status, output: edited ?? undefined },
  });
  return { ok: true, action };
}

export async function applyAIToSection(workspaceId: string, stage: string, content: string) {
  const { saveSection } = await import("@/features/research/actions");
  await saveSection(workspaceId, stage as never, content);
  return { ok: true };
}
