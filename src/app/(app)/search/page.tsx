import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { tenantWhere } from "@/lib/tenant";
import { Card } from "@/components/ui/card";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const user = await requireUser();
  const { q = "" } = await searchParams;
  const tenant = tenantWhere(user);
  const query = q.trim();

  const [issues, workspaces, evidence, surveys, publications] = query.length < 2
    ? [[], [], [], [], []]
    : await Promise.all([
        prisma.issue.findMany({ where: { title: { contains: query } }, take: 8 }),
        prisma.workspace.findMany({ where: { ...tenant, title: { contains: query } }, take: 8 }),
        prisma.evidence.findMany({ where: { ...tenant, title: { contains: query } }, take: 8 }),
        prisma.survey.findMany({ where: { ...tenant, title: { contains: query } }, take: 8 }),
        prisma.publication.findMany({ where: { ...tenant, title: { contains: query } }, take: 8 }),
      ]);

  const groups = [
    { title: "Isu", items: issues.map((i) => ({ href: `/issues/${i.slug}`, title: i.title })) },
    { title: "Workspace", items: workspaces.map((w) => ({ href: `/workspaces/${w.id}`, title: w.title })) },
    { title: "Evidence", items: evidence.map((e) => ({ href: "/documents", title: e.title })) },
    { title: "Survei", items: surveys.map((s) => ({ href: `/surveys/${s.id}`, title: s.title })) },
    { title: "Publikasi", items: publications.map((p) => ({ href: "/publications", title: p.title })) },
  ];

  return (
    <div>
      <h1 className="text-2xl font-semibold text-navy">Pencarian</h1>
      <p className="text-sm text-muted">{query ? `Hasil untuk “${query}”` : "Ketik minimal 2 huruf."}</p>
      <div className="mt-6 space-y-4">
        {groups.map((g) => (
          <Card key={g.title}>
            <h2 className="font-semibold text-navy">{g.title}</h2>
            <div className="mt-2 space-y-1">
              {g.items.map((item) => (
                <Link key={item.href + item.title} href={item.href} className="block text-sm text-accent">{item.title}</Link>
              ))}
              {!g.items.length && <p className="text-sm text-muted">Tidak ada hasil.</p>}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
