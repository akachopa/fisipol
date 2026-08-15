import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { assertSameTenant } from "@/lib/tenant";
import { Card } from "@/components/ui/card";
import { SurveyCharts } from "@/features/survey/charts";

export default async function SurveyAnalyticsPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const survey = await prisma.survey.findUnique({
    where: { id },
    include: { questions: true, responses: { include: { answers: true } } },
  });
  if (!survey) notFound();
  assertSameTenant(user, survey.institutionId);

  const locations = survey.responses.reduce<Record<string, number>>((acc, r) => {
    const key = r.location || "Tidak diketahui";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-navy">Analitik · {survey.title}</h1>
      <div className="grid gap-3 md:grid-cols-3">
        <Card><p className="text-xs text-muted">Total respons</p><p className="text-3xl font-semibold">{survey.responses.length}</p></Card>
        <Card><p className="text-xs text-muted">Pertanyaan</p><p className="text-3xl font-semibold">{survey.questions.length}</p></Card>
        <Card><p className="text-xs text-muted">Lokasi unik</p><p className="text-3xl font-semibold">{Object.keys(locations).length}</p></Card>
      </div>
      <div className="flex gap-3 text-sm">
        <a className="text-accent" href={`/api/export/csv?surveyId=${survey.id}`}>Unduh CSV</a>
        <a className="text-accent" href={`/api/export/xlsx?surveyId=${survey.id}`}>Unduh XLSX</a>
        <a className="text-accent" href={`/api/export/json?surveyId=${survey.id}`}>Unduh JSON</a>
      </div>
      <SurveyCharts
        blocks={survey.questions.map((q) => {
          const counts: Record<string, number> = {};
          for (const r of survey.responses) {
            const v = r.answers.find((a) => a.questionId === q.id)?.value ?? "—";
            counts[v] = (counts[v] || 0) + 1;
          }
          return { prompt: q.prompt, data: Object.entries(counts).map(([name, value]) => ({ name, value })) };
        })}
      />
    </div>
  );
}
