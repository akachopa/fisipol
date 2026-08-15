import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { assertSameTenant } from "@/lib/tenant";
import { Badge, Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default async function SurveyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const survey = await prisma.survey.findUnique({
    where: { id },
    include: { questions: { orderBy: { order: "asc" } }, responses: true, workspace: true },
  });
  if (!survey) notFound();
  assertSameTenant(user, survey.institutionId);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge>{survey.status}</Badge>
          <h1 className="mt-2 text-2xl font-semibold text-navy">{survey.title}</h1>
          <p className="text-sm text-muted">{survey.responses.length} respons</p>
        </div>
        <div className="flex gap-2">
          <Link href={`/s/${survey.slug}`} className={cn(buttonVariants({ variant: "outline" }))}>Isi / tautan publik</Link>
          <Link href={`/surveys/${survey.id}/analytics`} className={cn(buttonVariants())}>Analitik</Link>
        </div>
      </div>
      {survey.workspace && (
        <Link href={`/workspaces/${survey.workspace.id}?tab=survei`} className="text-sm text-accent">
          Buka di workspace
        </Link>
      )}
      <Card>
        {survey.questions.map((q, i) => (
          <p key={q.id} className="border-b border-line py-2 text-sm">{i + 1}. {q.prompt}</p>
        ))}
      </Card>
    </div>
  );
}
