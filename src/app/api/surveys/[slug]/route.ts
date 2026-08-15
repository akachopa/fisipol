import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const survey = await prisma.survey.findUnique({
    where: { slug },
    include: { questions: { orderBy: { order: "asc" } } },
  });
  if (!survey || survey.status !== "PUBLISHED") {
    return NextResponse.json({ error: true }, { status: 404 });
  }
  return NextResponse.json({
    title: survey.title,
    description: survey.description,
    questions: survey.questions,
  });
}
