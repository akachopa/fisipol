import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { tenantWhere } from "@/lib/tenant";
import { Card } from "@/components/ui/card";

export default async function AnalysisPage() {
  const user = await requireUser();
  const workspaces = await prisma.workspace.findMany({
    where: tenantWhere(user),
    include: { _count: { select: { findings: true, codes: true, interviews: true } } },
  });
  return (
    <div>
      <h1 className="text-2xl font-semibold text-navy">Analisis</h1>
      <p className="mt-1 text-sm text-muted">Masuk ke workspace untuk coding kualitatif atau statistik deskriptif.</p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {workspaces.map((w) => (
          <Card key={w.id}>
            <h2 className="font-semibold text-navy">{w.title}</h2>
            <p className="text-sm text-muted">{w._count.interviews} wawancara · {w._count.codes} kode · {w._count.findings} temuan</p>
            <div className="mt-3 flex gap-3 text-sm">
              <Link className="text-accent" href={`/workspaces/${w.id}?tab=kualitatif`}>Kualitatif</Link>
              <Link className="text-accent" href={`/workspaces/${w.id}?tab=kuantitatif`}>Kuantitatif</Link>
              <Link className="text-accent" href={`/workspaces/${w.id}?tab=argumen`}>Argumen</Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
