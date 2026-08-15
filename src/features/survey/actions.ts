"use server";

import { revalidatePath } from "next/cache";
import { QuestionType, SurveyStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { assertSameTenant, requireInstitutionId } from "@/lib/tenant";
import { logActivity, notify } from "@/lib/activity";
import { slugify } from "@/lib/utils";

export async function createSurvey(formData: FormData) {
  const user = await requireUser();
  const institutionId = requireInstitutionId(user);
  const workspaceId = String(formData.get("workspaceId") || "") || null;
  const title = String(formData.get("title") || "Survei baru");
  const survey = await prisma.survey.create({
    data: {
      institutionId,
      workspaceId,
      title,
      description: String(formData.get("description") || "") || null,
      slug: `${slugify(title)}-${Date.now().toString(36)}`,
      createdById: user.id,
    },
  });
  revalidatePath("/surveys");
  return { id: survey.id };
}

export async function addSurveyQuestion(surveyId: string, formData: FormData) {
  const user = await requireUser();
  const survey = await prisma.survey.findUnique({ where: { id: surveyId } });
  if (!survey) return { error: "Survei tidak ditemukan." };
  assertSameTenant(user, survey.institutionId);

  const count = await prisma.surveyQuestion.count({ where: { surveyId } });
  await prisma.surveyQuestion.create({
    data: {
      surveyId,
      type: (String(formData.get("type") || "SHORT_ANSWER") as QuestionType),
      prompt: String(formData.get("prompt") || "Pertanyaan"),
      required: formData.get("required") === "on",
      options: String(formData.get("options") || "[]"),
      helpText: String(formData.get("helpText") || "") || null,
      order: count,
    },
  });
  revalidatePath(`/surveys/${surveyId}`);
  return { ok: true };
}

export async function updateSurveyStatus(surveyId: string, status: SurveyStatus) {
  const user = await requireUser();
  const survey = await prisma.survey.findUnique({ where: { id: surveyId } });
  if (!survey) return { error: "Survei tidak ditemukan." };
  assertSameTenant(user, survey.institutionId);
  await prisma.survey.update({ where: { id: surveyId }, data: { status } });
  revalidatePath(`/surveys/${surveyId}`);
  return { ok: true };
}

export async function submitSurveyResponse(slug: string, answers: Record<string, string>, meta?: { respondent?: string; location?: string }) {
  const survey = await prisma.survey.findUnique({
    where: { slug },
    include: { questions: true },
  });
  if (!survey || survey.status !== "PUBLISHED") {
    return { error: "Survei tidak tersedia." };
  }

  const response = await prisma.surveyResponse.create({
    data: {
      surveyId: survey.id,
      respondent: meta?.respondent,
      location: meta?.location,
      answers: {
        create: survey.questions
          .filter((q) => answers[q.id] !== undefined)
          .map((q) => ({ questionId: q.id, value: answers[q.id] })),
      },
    },
  });

  const owner = await prisma.user.findFirst({
    where: { id: survey.createdById },
  });
  if (owner) {
    await notify({
      userId: owner.id,
      type: "SURVEY_RESPONSE",
      title: "Survei mendapat respons baru",
      body: `${survey.title} menerima satu respons.`,
      href: `/surveys/${survey.id}/analytics`,
    });
  }

  return { ok: true, id: response.id };
}

export async function seedDemoResponses(surveyId: string) {
  const user = await requireUser();
  const survey = await prisma.survey.findUnique({
    where: { id: surveyId },
    include: { questions: true },
  });
  if (!survey) return { error: "Survei tidak ditemukan." };
  assertSameTenant(user, survey.institutionId);

  const samples = [
    { respondent: "R-01", location: "Ratu Agung", values: ["24", "Perempuan", "4", "Ya", "Informasi kurang jelas"] },
    { respondent: "R-02", location: "Muara Bangkahulu", values: ["21", "Laki-laki", "3", "Tidak", "Antrian panjang"] },
    { respondent: "R-03", location: "Selebar", values: ["26", "Perempuan", "5", "Ya", "Petugas ramah"] },
    { respondent: "R-04", location: "Sungai Serut", values: ["19", "Laki-laki", "2", "Tidak", "Aplikasi sering error"] },
    { respondent: "R-05", location: "Teluk Segara", values: ["23", "Perempuan", "4", "Ya", "Jam layanan terbatas"] },
  ];

  for (const sample of samples) {
    await prisma.surveyResponse.create({
      data: {
        surveyId,
        respondent: sample.respondent,
        location: sample.location,
        answers: {
          create: survey.questions.map((q, i) => ({
            questionId: q.id,
            value: sample.values[i] ?? "3",
          })),
        },
      },
    });
  }

  await logActivity({
    userId: user.id,
    institutionId: survey.institutionId,
    workspaceId: survey.workspaceId,
    action: "survey.demo_responses",
    detail: survey.title,
  });

  revalidatePath(`/surveys/${surveyId}`);
  return { ok: true };
}
