import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Badge, Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn, parseJson } from "@/lib/utils";

export default async function IssueDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const issue = await prisma.issue.findUnique({
    where: { slug },
    include: { category: true, workspaces: true, evidence: true },
  });
  if (!issue) notFound();
  const actors = parseJson<string[]>(issue.actors, []);
  const questions = parseJson<string[]>(issue.discussionQs, []);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Badge tone="accent">{issue.category.name}</Badge>
          <h1 className="mt-2 text-2xl font-semibold text-navy">{issue.title}</h1>
          <p className="text-sm text-muted">{issue.location} · {issue.period}</p>
        </div>
        <Link href={`/workspaces/new?issueId=${issue.id}&type=RESEARCH`} className={cn(buttonVariants())}>
          Create Workspace
        </Link>
      </div>
      <Card>
        <h2 className="font-semibold text-navy">Latar belakang</h2>
        <p className="mt-2 text-sm leading-7 text-slate-600">{issue.background || issue.description}</p>
      </Card>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="font-semibold text-navy">Aktor</h2>
          <ul className="mt-2 list-disc pl-5 text-sm">{actors.map((a) => <li key={a}>{a}</li>)}</ul>
        </Card>
        <Card>
          <h2 className="font-semibold text-navy">Pertanyaan diskusi</h2>
          <ul className="mt-2 list-disc pl-5 text-sm">{questions.map((a) => <li key={a}>{a}</li>)}</ul>
        </Card>
      </div>
      <Card>
        <h2 className="font-semibold text-navy">Evidence tersedia</h2>
        <ul className="mt-2 space-y-1 text-sm">
          {issue.evidence.map((e) => <li key={e.id}>{e.title}</li>)}
          {!issue.evidence.length && <li className="text-muted">Belum ada evidence terhubung.</li>}
        </ul>
      </Card>
      <Card>
        <h2 className="font-semibold text-navy">Riset terkait</h2>
        {issue.workspaces.map((w) => (
          <Link key={w.id} href={`/workspaces/${w.id}`} className="mt-2 block text-sm text-accent">{w.title}</Link>
        ))}
      </Card>
    </div>
  );
}
