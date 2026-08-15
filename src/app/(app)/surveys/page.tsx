import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { tenantWhere } from "@/lib/tenant";
import { Badge, Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { createSurvey } from "@/features/survey/actions";

export default async function SurveysPage() {
  const user = await requireUser();
  const surveys = await prisma.survey.findMany({
    where: tenantWhere(user),
    include: { _count: { select: { responses: true, questions: true } } },
    orderBy: { updatedAt: "desc" },
  });
  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-navy">Survey & Data</h1>
        <form action={async (fd) => {
          "use server";
          const result = await createSurvey(fd);
          if (result.id) {
            const { redirect } = await import("next/navigation");
            redirect(`/surveys/${result.id}`);
          }
        }}>
          <input type="hidden" name="title" value="Survei baru" />
          <button className={cn(buttonVariants())}>Buat survei</button>
        </form>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {surveys.map((s) => (
          <Link key={s.id} href={`/surveys/${s.id}`}>
            <Card>
              <Badge>{s.status}</Badge>
              <h2 className="mt-2 font-semibold text-navy">{s.title}</h2>
              <p className="text-sm text-muted">{s._count.questions} pertanyaan · {s._count.responses} respons</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
