import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PublicSurveyForm } from "@/features/survey/public-form";

export default async function PublicSurveyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const survey = await prisma.survey.findUnique({
    where: { slug },
    include: { questions: { orderBy: { order: "asc" } } },
  });
  if (!survey || survey.status !== "PUBLISHED") notFound();

  return (
    <div className="min-h-screen bg-paper px-4 py-12">
      <PublicSurveyForm
        slug={survey.slug}
        title={survey.title}
        description={survey.description}
        questions={survey.questions.map((q) => ({
          id: q.id,
          prompt: q.prompt,
          type: q.type,
          required: q.required,
        }))}
      />
    </div>
  );
}
