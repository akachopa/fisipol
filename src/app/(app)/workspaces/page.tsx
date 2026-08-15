import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { tenantWhere } from "@/lib/tenant";
import { Badge, Card, Progress } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { WORKSPACE_TYPE_LABEL } from "@/lib/constants";
import { cn, relativeTime } from "@/lib/utils";

export default async function WorkspacesPage() {
  const user = await requireUser();
  const workspaces = await prisma.workspace.findMany({
    where: tenantWhere(user),
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-navy">Workspace</h1>
          <p className="text-sm text-muted">Setiap penelitian, kebijakan, survei, atau kelas punya ruangnya sendiri.</p>
        </div>
        <Link href="/workspaces/new" className={cn(buttonVariants())}>Workspace baru</Link>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {workspaces.map((w) => (
          <Link key={w.id} href={`/workspaces/${w.id}`}>
            <Card className="h-full hover:border-accent/40">
              <Badge tone="accent">{WORKSPACE_TYPE_LABEL[w.type]}</Badge>
              <h2 className="mt-3 font-semibold text-navy">{w.title}</h2>
              <p className="mt-1 line-clamp-2 text-sm text-muted">{w.description}</p>
              <div className="mt-4">
                <Progress value={w.progress} />
                <p className="mt-2 text-xs text-muted">{w.progress}% · {relativeTime(w.updatedAt)}</p>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
