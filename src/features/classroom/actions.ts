"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePermission, requireUser } from "@/lib/rbac";
import { assertSameTenant, requireInstitutionId } from "@/lib/tenant";
import { notify } from "@/lib/activity";

export async function createClassroom(formData: FormData) {
  const user = await requirePermission("classroom.create");
  const institutionId = requireInstitutionId(user);
  const classroom = await prisma.classroom.create({
    data: {
      institutionId,
      name: String(formData.get("name") || "Kelas baru"),
      course: String(formData.get("course") || "") || null,
      semester: String(formData.get("semester") || "") || null,
      lecturerId: user.id,
      inviteCode: Math.random().toString(36).slice(2, 8).toUpperCase(),
    },
  });
  revalidatePath("/classroom");
  return { id: classroom.id };
}

export async function joinClassroom(code: string) {
  const user = await requireUser();
  const classroom = await prisma.classroom.findUnique({ where: { inviteCode: code.toUpperCase() } });
  if (!classroom) return { error: "Kode kelas tidak valid." };
  assertSameTenant(user, classroom.institutionId);
  await prisma.classMember.upsert({
    where: { classId_userId: { classId: classroom.id, userId: user.id } },
    update: {},
    create: { classId: classroom.id, userId: user.id },
  });
  revalidatePath("/classroom");
  return { ok: true, id: classroom.id };
}

export async function createCaseStudy(classId: string, formData: FormData) {
  const user = await requireUser();
  const classroom = await prisma.classroom.findUnique({ where: { id: classId } });
  if (!classroom) return { error: "Kelas tidak ditemukan." };
  assertSameTenant(user, classroom.institutionId);
  const created = await prisma.caseStudy.create({
    data: {
      classId,
      title: String(formData.get("title") || "Studi kasus"),
      background: String(formData.get("background") || "") || null,
      problem: String(formData.get("problem") || "") || null,
      actors: String(formData.get("actors") || "[]"),
      questions: String(formData.get("questions") || "[]"),
      context: String(formData.get("context") || "") || null,
    },
  });
  revalidatePath(`/classroom/${classId}`);
  return { id: created.id };
}

export async function createAssignment(classId: string, formData: FormData) {
  const user = await requireUser();
  const classroom = await prisma.classroom.findUnique({
    where: { id: classId },
    include: { members: true },
  });
  if (!classroom) return { error: "Kelas tidak ditemukan." };
  assertSameTenant(user, classroom.institutionId);
  const assignment = await prisma.assignment.create({
    data: {
      classId,
      title: String(formData.get("title") || "Tugas"),
      description: String(formData.get("description") || "") || null,
      createdById: user.id,
    },
  });
  for (const member of classroom.members) {
    await notify({
      userId: member.userId,
      type: "ASSIGNMENT",
      title: "Tugas baru",
      body: assignment.title,
      href: `/classroom/${classId}`,
    });
  }
  revalidatePath(`/classroom/${classId}`);
  return { id: assignment.id };
}

export async function submitAssignment(assignmentId: string, content: string) {
  const user = await requireUser();
  const assignment = await prisma.assignment.findUnique({
    where: { id: assignmentId },
    include: { classroom: true },
  });
  if (!assignment) return { error: "Tugas tidak ditemukan." };
  await prisma.submission.upsert({
    where: { assignmentId_userId: { assignmentId, userId: user.id } },
    update: { content },
    create: { assignmentId, userId: user.id, content },
  });
  await notify({
    userId: assignment.createdById,
    type: "ASSIGNMENT",
    title: "Mahasiswa mengumpulkan tugas",
    body: `${user.name} mengumpulkan ${assignment.title}`,
    href: `/classroom/${assignment.classId}`,
  });
  revalidatePath(`/classroom/${assignment.classId}`);
  return { ok: true };
}
