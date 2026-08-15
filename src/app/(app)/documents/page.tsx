import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { tenantWhere } from "@/lib/tenant";
import { Badge, Card } from "@/components/ui/card";

export default async function DocumentsPage() {
  const user = await requireUser();
  const [docs, evidence] = await Promise.all([
    prisma.document.findMany({ where: tenantWhere(user), orderBy: { createdAt: "desc" } }),
    prisma.evidence.findMany({ where: tenantWhere(user), orderBy: { createdAt: "desc" }, take: 20 }),
  ]);
  return (
    <div>
      <h1 className="text-2xl font-semibold text-navy">Dokumen & Referensi</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {[...docs.map((d) => ({ id: d.id, title: d.title, kind: d.kind, extra: d.description })),
          ...evidence.map((e) => ({ id: e.id, title: e.title, kind: e.type, extra: e.citation }))].map((item) => (
          <Card key={item.id}>
            <Badge>{item.kind}</Badge>
            <p className="mt-2 font-medium text-navy">{item.title}</p>
            <p className="text-sm text-muted">{item.extra}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
