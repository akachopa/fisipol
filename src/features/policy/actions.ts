"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { assertSameTenant } from "@/lib/tenant";

async function scopePolicy(workspaceId: string) {
  const user = await requireUser();
  const workspace = await prisma.workspace.findUnique({
    where: { id: workspaceId },
    include: { policy: true },
  });
  if (!workspace) throw new Error("Workspace tidak ditemukan.");
  assertSameTenant(user, workspace.institutionId);
  let policy = workspace.policy;
  if (!policy) {
    policy = await prisma.policyAnalysis.create({
      data: { workspaceId, issueTitle: workspace.title },
    });
  }
  return { user, workspace, policy };
}

export async function addProblemNode(workspaceId: string, kind: string, label: string) {
  const { policy } = await scopePolicy(workspaceId);
  await prisma.problemNode.create({
    data: { policyId: policy.id, kind, label, x: 180, y: kind === "EFFECT" ? 40 : kind === "PROBLEM" ? 180 : 320 },
  });
  revalidatePath(`/workspaces/${workspaceId}/policy`);
}

export async function addStakeholder(workspaceId: string, formData: FormData) {
  const { policy } = await scopePolicy(workspaceId);
  await prisma.stakeholder.create({
    data: {
      policyId: policy.id,
      name: String(formData.get("name") || "Stakeholder"),
      interest: Number(formData.get("interest") || 50),
      influence: Number(formData.get("influence") || 50),
      position: String(formData.get("position") || "netral"),
      impact: String(formData.get("impact") || "") || null,
      strategy: String(formData.get("strategy") || "") || null,
    },
  });
  revalidatePath(`/workspaces/${workspaceId}/policy`);
}

export async function addAlternative(workspaceId: string, formData: FormData) {
  const { policy } = await scopePolicy(workspaceId);
  await prisma.policyAlternative.create({
    data: {
      policyId: policy.id,
      title: String(formData.get("title") || "Alternatif"),
      benefits: String(formData.get("benefits") || "") || null,
      risks: String(formData.get("risks") || "") || null,
      cost: String(formData.get("cost") || "") || null,
      feasibility: Number(formData.get("feasibility") || 50),
      difficulty: Number(formData.get("difficulty") || 50),
      expectedImpact: Number(formData.get("expectedImpact") || 50),
    },
  });
  revalidatePath(`/workspaces/${workspaceId}/policy`);
}

export async function addEvaluation(workspaceId: string, criterion: string, score: number, note?: string) {
  const { policy } = await scopePolicy(workspaceId);
  await prisma.policyEvaluation.create({
    data: { policyId: policy.id, criterion, score, note },
  });
  revalidatePath(`/workspaces/${workspaceId}/policy`);
}

export async function addClaim(workspaceId: string, treeTitle: string, statement: string) {
  const user = await requireUser();
  const workspace = await prisma.workspace.findUnique({ where: { id: workspaceId } });
  if (!workspace) throw new Error("Workspace tidak ditemukan.");
  assertSameTenant(user, workspace.institutionId);
  const tree = await prisma.argumentTree.create({
    data: {
      workspaceId,
      title: treeTitle,
      claims: { create: { statement } },
    },
  });
  revalidatePath(`/workspaces/${workspaceId}/arguments`);
  return { id: tree.id };
}

export async function addCounter(claimId: string, text: string, workspaceId: string) {
  await requireUser();
  await prisma.counterArgument.create({ data: { claimId, text } });
  revalidatePath(`/workspaces/${workspaceId}/arguments`);
}
