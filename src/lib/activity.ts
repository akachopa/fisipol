import { prisma } from "@/lib/prisma";
import type { NotificationType } from "@prisma/client";

export async function logActivity(input: {
  userId: string;
  institutionId?: string | null;
  workspaceId?: string | null;
  action: string;
  detail?: string;
}) {
  await prisma.activity.create({
    data: {
      userId: input.userId,
      institutionId: input.institutionId ?? undefined,
      workspaceId: input.workspaceId ?? undefined,
      action: input.action,
      detail: input.detail,
    },
  });
}

export async function notify(input: {
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  href?: string;
}) {
  await prisma.notification.create({ data: input });
}
