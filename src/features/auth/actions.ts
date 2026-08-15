"use server";

import bcrypt from "bcryptjs";
import { z } from "zod";
import { signIn, auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { AuthError } from "next-auth";
import { Role } from "@prisma/client";

const registerSchema = z.object({
  name: z.string().min(3),
  email: z.string().email(),
  password: z.string().min(8),
});

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  try {
    await signIn("credentials", { email, password, redirectTo: "/dashboard" });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Email atau kata sandi tidak sesuai." };
    }
    throw error;
  }
}

export async function registerAction(formData: FormData) {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: "Lengkapi nama, email, dan kata sandi minimal 8 karakter." };

  const exists = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (exists) return { error: "Email sudah terdaftar." };

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      passwordHash,
      role: Role.STUDENT,
      onboardingCompleted: false,
    },
  });

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: "/onboarding",
    });
  } catch (error) {
    if (error instanceof AuthError) return { error: "Registrasi berhasil, silakan masuk." };
    throw error;
  }
}

export async function completeOnboarding(formData: FormData) {
  const user = await requireUser();
  const role = String(formData.get("role") || "STUDENT") as Role;
  const institutionId = String(formData.get("institutionId") || "");
  const interests = String(formData.get("interests") || "[]");

  await prisma.user.update({
    where: { id: user.id },
    data: {
      role,
      institutionId: institutionId || user.institutionId,
      interests,
      onboardingCompleted: true,
    },
  });

  return { ok: true };
}

export async function refreshSessionAfterOnboarding() {
  const session = await auth();
  return { completed: Boolean(session?.user) };
}
