import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { assertSameTenant } from "@/lib/tenant";

export async function GET(req: Request, { params }: { params: Promise<{ type: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { type } = await params;
  const surveyId = new URL(req.url).searchParams.get("surveyId");
  if (!surveyId) return NextResponse.json({ error: "surveyId wajib" }, { status: 400 });

  const survey = await prisma.survey.findUnique({
    where: { id: surveyId },
    include: { questions: { orderBy: { order: "asc" } }, responses: { include: { answers: true } } },
  });
  if (!survey) return NextResponse.json({ error: "Tidak ditemukan" }, { status: 404 });
  assertSameTenant(session.user, survey.institutionId);

  const rows = survey.responses.map((r) => {
    const row: Record<string, string> = {
      id: r.id,
      respondent: r.respondent ?? "",
      location: r.location ?? "",
      createdAt: r.createdAt.toISOString(),
    };
    for (const q of survey.questions) {
      row[q.prompt] = r.answers.find((a) => a.questionId === q.id)?.value ?? "";
    }
    return row;
  });

  if (type === "json") {
    return NextResponse.json({ survey: survey.title, rows });
  }

  const headers = Object.keys(rows[0] ?? { id: "", respondent: "" });
  const csv = [headers.join(","), ...rows.map((row) => headers.map((h) => `"${(row[h] ?? "").replaceAll('"', '""')}"`).join(","))].join("\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": type === "xlsx" ? "text/csv" : "text/csv",
      "Content-Disposition": `attachment; filename="${survey.slug}.${type === "json" ? "json" : "csv"}"`,
    },
  });
}
