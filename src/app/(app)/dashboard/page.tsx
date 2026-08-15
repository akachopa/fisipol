import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { tenantWhere } from "@/lib/tenant";
import { Badge, Card, Progress } from "@/components/ui/card";
import { WORKSPACE_TYPE_LABEL } from "@/lib/constants";
import { relativeTime } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default async function DashboardPage() {
  const user = await requireUser();
  const tenant = tenantWhere(user);

  const [workspaces, surveys, students, activities, issues, notifications] = await Promise.all([
    prisma.workspace.findMany({
      where: tenant,
      orderBy: { updatedAt: "desc" },
      include: { createdBy: true },
    }),
    prisma.survey.findMany({ where: { ...tenant, status: "PUBLISHED" } }),
    prisma.user.count({ where: { ...tenant, role: "STUDENT" } }),
    prisma.activity.findMany({
      where: { institutionId: user.institutionId ?? undefined },
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { user: true },
    }),
    prisma.issue.findMany({ where: { featured: true }, take: 5, include: { category: true } }),
    prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
  ]);

  const active = workspaces.filter((w) => w.status === "ACTIVE");
  const research = workspaces.filter((w) => w.type === "RESEARCH" && w.status !== "ARCHIVED");
  const avg = active.length ? Math.round(active.reduce((s, w) => s + w.progress, 0) / active.length) : 0;

  const stats = [
    { label: "Workspace Aktif", value: active.length },
    { label: "Penelitian Berjalan", value: research.length },
    { label: "Survey Aktif", value: surveys.length },
    { label: "Mahasiswa", value: students },
    { label: "Progress Rata-rata", value: `${avg}%` },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted">Selamat bekerja</p>
          <h1 className="text-2xl font-semibold text-navy">{user.name}</h1>
          <p className="text-sm text-muted">Ruang berpikir digital — mulai dari isu, bukan dari kesimpulan.</p>
        </div>
        <Link href="/workspaces/new" className={cn(buttonVariants())}>
          Buat Workspace
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((s) => (
          <Card key={s.label} className="p-4">
            <p className="text-xs uppercase tracking-wide text-muted">{s.label}</p>
            <p className="mt-2 text-3xl font-semibold text-navy">{s.value}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-navy">Workspace terbaru</h2>
            <Link href="/workspaces" className="text-sm text-accent">Lihat semua</Link>
          </div>
          <div className="space-y-3">
            {workspaces.slice(0, 5).map((w) => (
              <Link key={w.id} href={`/workspaces/${w.id}`} className="block rounded-xl border border-line p-3 hover:bg-slate-50">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-navy">{w.title}</p>
                    <p className="text-xs text-muted">{WORKSPACE_TYPE_LABEL[w.type]} · {relativeTime(w.updatedAt)}</p>
                  </div>
                  <Badge>{w.progress}%</Badge>
                </div>
                <div className="mt-2">
                  <Progress value={w.progress} />
                </div>
              </Link>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 font-semibold text-navy">Isu populer</h2>
          <div className="space-y-3">
            {issues.map((issue) => (
              <Link key={issue.id} href={`/issues/${issue.slug}`} className="block">
                <p className="text-sm font-medium text-navy">{issue.title}</p>
                <Badge tone="accent">{issue.category.name}</Badge>
              </Link>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 font-semibold text-navy">Aktivitas terbaru</h2>
          <div className="space-y-3">
            {activities.map((a) => (
              <div key={a.id} className="text-sm">
                <p className="text-navy"><span className="font-medium">{a.user.name}</span> · {a.action}</p>
                <p className="text-xs text-muted">{a.detail} · {relativeTime(a.createdAt)}</p>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <h2 className="mb-4 font-semibold text-navy">Tugas & notifikasi</h2>
          <div className="space-y-3">
            {notifications.map((n) => (
              <Link key={n.id} href={n.href || "/notifications"} className="block text-sm">
                <p className="font-medium text-navy">{n.title}</p>
                <p className="text-xs text-muted">{n.body}</p>
              </Link>
            ))}
            {!notifications.length && <p className="text-sm text-muted">Tidak ada notifikasi baru.</p>}
          </div>
        </Card>
      </div>
    </div>
  );
}
