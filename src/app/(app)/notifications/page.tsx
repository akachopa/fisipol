import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { Card } from "@/components/ui/card";
import { relativeTime } from "@/lib/utils";
import Link from "next/link";

export default async function NotificationsPage() {
  const user = await requireUser();
  const items = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
  await prisma.notification.updateMany({ where: { userId: user.id, read: false }, data: { read: true } });

  return (
    <div>
      <h1 className="text-2xl font-semibold text-navy">Notifikasi</h1>
      <div className="mt-6 space-y-3">
        {items.map((n) => (
          <Link key={n.id} href={n.href || "#"}>
            <Card>
              <p className="font-medium text-navy">{n.title}</p>
              <p className="text-sm text-muted">{n.body}</p>
              <p className="mt-1 text-xs">{relativeTime(n.createdAt)}</p>
            </Card>
          </Link>
        ))}
        {!items.length && <p className="text-sm text-muted">Belum ada notifikasi.</p>}
      </div>
    </div>
  );
}
