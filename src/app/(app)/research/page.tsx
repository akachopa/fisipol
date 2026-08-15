import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { tenantWhere } from "@/lib/tenant";
import { Card, Progress } from "@/components/ui/card";

export default async function ResearchHubPage() {
  const user = await requireUser();
  const items = await prisma.workspace.findMany({
    where: { ...tenantWhere(user), type: "RESEARCH" },
    include: { research: { include: { questions: true } } },
    orderBy: { updatedAt: "desc" },
  });
  return (
    <div>
      <h1 className="text-2xl font-semibold text-navy">Penelitian</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {items.map((w) => (
          <Link key={w.id} href={`/workspaces/${w.id}?tab=penelitian`}>
            <Card>
              <h2 className="font-semibold text-navy">{w.title}</h2>
              <p className="mt-1 text-sm text-muted">{w.research?.questions[0]?.text || "Belum ada research question"}</p>
              <div className="mt-3"><Progress value={w.progress} /></div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
