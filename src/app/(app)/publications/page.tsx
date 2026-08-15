import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { tenantWhere } from "@/lib/tenant";
import { Badge, Card } from "@/components/ui/card";

export default async function PublicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const user = await requireUser();
  const { q } = await searchParams;
  const items = await prisma.knowledgeItem.findMany({
    where: {
      ...tenantWhere(user),
      ...(q ? { title: { contains: q } } : {}),
    },
    orderBy: { createdAt: "desc" },
  });
  const pubs = await prisma.publication.findMany({
    where: tenantWhere(user),
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold text-navy">Publikasi & Knowledge Repository</h1>
      <p className="mt-1 text-sm text-muted">Penelitian tidak berhenti sebagai PDF. Temuan dapat dicari dan dipakai ulang.</p>
      <form className="mt-4">
        <input name="q" defaultValue={q} placeholder="Cari topik, tahun, temuan..." className="h-10 w-full max-w-md rounded-xl border px-3 text-sm" />
      </form>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {pubs.map((p) => (
          <Card key={p.id}>
            <Badge tone="accent">{p.type}</Badge>
            <h2 className="mt-2 font-semibold text-navy">{p.title}</h2>
            <p className="mt-2 line-clamp-4 text-sm text-muted">{p.content}</p>
          </Card>
        ))}
        {items.map((k) => (
          <Card key={k.id}>
            <Badge>{k.kind}</Badge>
            <h2 className="mt-2 font-medium text-navy">{k.title}</h2>
            <p className="text-sm text-muted">{k.summary}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
