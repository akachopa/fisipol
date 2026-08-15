import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { tenantWhere } from "@/lib/tenant";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const user = session.user;
  const q = new URL(req.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) return NextResponse.json({ results: [] });

  const tenant = tenantWhere(user);
  const [issues, workspaces, evidence, surveys, publications] = await Promise.all([
    prisma.issue.findMany({
      where: { OR: [{ title: { contains: q } }, { description: { contains: q } }] },
      take: 6,
    }),
    prisma.workspace.findMany({
      where: { ...tenant, title: { contains: q } },
      take: 6,
    }),
    prisma.evidence.findMany({
      where: { ...tenant, title: { contains: q } },
      take: 6,
    }),
    prisma.survey.findMany({
      where: { ...tenant, title: { contains: q } },
      take: 6,
    }),
    prisma.publication.findMany({
      where: { ...tenant, title: { contains: q } },
      take: 6,
    }),
  ]);

  return NextResponse.json({
    results: [
      ...issues.map((i) => ({ type: "issue", id: i.id, title: i.title, href: `/issues/${i.slug}` })),
      ...workspaces.map((w) => ({ type: "workspace", id: w.id, title: w.title, href: `/workspaces/${w.id}` })),
      ...evidence.map((e) => ({ type: "evidence", id: e.id, title: e.title, href: `/documents` })),
      ...surveys.map((s) => ({ type: "survey", id: s.id, title: s.title, href: `/surveys/${s.id}` })),
      ...publications.map((p) => ({ type: "publication", id: p.id, title: p.title, href: `/publications` })),
    ],
  });
}
