import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { assertSameTenant } from "@/lib/tenant";
import { WorkspaceView } from "@/features/workspace/workspace-view";

export default async function WorkspacePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string; stage?: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const { tab, stage } = await searchParams;

  const workspace = await prisma.workspace.findUnique({
    where: { id },
    include: {
      issue: { include: { category: true } },
      members: { include: { user: true } },
      research: {
        include: {
          sections: { orderBy: { stage: "asc" } },
          questions: true,
          objectives: true,
          variables: true,
        },
      },
      evidence: { orderBy: { createdAt: "desc" } },
      surveys: { include: { questions: true, responses: { include: { answers: true } } } },
      interviews: true,
      findings: { include: { theme: true } },
      codes: { include: { quotes: true, theme: true } },
      themes: true,
      policy: { include: { nodes: true, stakeholders: true, alternatives: true, evaluations: true } },
      arguments: { include: { claims: { include: { counters: true } } } },
      conversations: { include: { messages: true, actions: { orderBy: { createdAt: "desc" }, take: 6 } } },
      comments: { include: { user: true }, orderBy: { createdAt: "desc" }, take: 8 },
      publications: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!workspace) notFound();
  assertSameTenant(user, workspace.institutionId);

  return (
    <WorkspaceView
      workspace={JSON.parse(JSON.stringify(workspace))}
      tab={tab}
      stage={stage}
      userName={user.name ?? "Anda"}
    />
  );
}
