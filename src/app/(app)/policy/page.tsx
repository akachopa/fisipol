import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { tenantWhere } from "@/lib/tenant";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default async function PolicyHubPage() {
  const user = await requireUser();
  const items = await prisma.workspace.findMany({
    where: { ...tenantWhere(user), type: "POLICY" },
    include: { policy: { include: { stakeholders: true, alternatives: true } } },
  });
  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-navy">Policy Studio</h1>
        <Link href="/workspaces/new?type=POLICY" className={cn(buttonVariants())}>Analisis baru</Link>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {items.map((w) => (
          <Link key={w.id} href={`/workspaces/${w.id}?tab=policy`}>
            <Card>
              <h2 className="font-semibold text-navy">{w.title}</h2>
              <p className="text-sm text-muted">
                {w.policy?.stakeholders.length ?? 0} stakeholder · {w.policy?.alternatives.length ?? 0} alternatif
              </p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
