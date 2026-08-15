import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Badge, Card } from "@/components/ui/card";
import { parseJson } from "@/lib/utils";

export default async function IssuesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const categories = await prisma.issueCategory.findMany({ orderBy: { name: "asc" } });
  const issues = await prisma.issue.findMany({
    where: category ? { category: { slug: category } } : undefined,
    include: { category: true },
    orderBy: { title: "asc" },
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold text-navy">Eksplor Isu</h1>
      <p className="mt-1 text-sm text-muted">Mulai dari fenomena, bukan dari judul yang sudah jadi.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href="/issues" className="rounded-full bg-navy px-3 py-1 text-xs text-white">Semua</Link>
        {categories.map((c) => (
          <Link key={c.id} href={`/issues?category=${c.slug}`} className="rounded-full bg-white px-3 py-1 text-xs text-navy">
            {c.name}
          </Link>
        ))}
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {issues.map((issue) => (
          <Link key={issue.id} href={`/issues/${issue.slug}`}>
            <Card className="h-full hover:border-accent/40">
              <Badge tone="accent">{issue.category.name}</Badge>
              <h2 className="mt-3 font-semibold text-navy">{issue.title}</h2>
              <p className="mt-1 line-clamp-3 text-sm text-muted">{issue.description}</p>
              <p className="mt-3 text-xs text-muted">{issue.location} · {issue.period}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {parseJson<string[]>(issue.tags, []).map((t) => (
                  <span key={t} className="text-[11px] text-slate-500">#{t}</span>
                ))}
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
