import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { tenantWhere } from "@/lib/tenant";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClassroom, joinClassroom } from "@/features/classroom/actions";
import { redirect } from "next/navigation";

export default async function ClassroomPage() {
  const user = await requireUser();
  const classes = await prisma.classroom.findMany({
    where: tenantWhere(user),
    include: { lecturer: true, _count: { select: { members: true, cases: true } } },
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold text-navy">Kelas & Kasus</h1>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <form
          action={async (fd) => {
            "use server";
            const result = await createClassroom(fd);
            if (result.id) redirect(`/classroom/${result.id}`);
          }}
          className="card space-y-2 p-5"
        >
          <h2 className="font-semibold text-navy">Buat kelas</h2>
          <Input name="name" placeholder="Nama kelas" required />
          <Input name="course" placeholder="Mata kuliah" />
          <Input name="semester" placeholder="Semester" />
          <Button type="submit">Buat</Button>
        </form>
        <form
          action={async (fd) => {
            "use server";
            const result = await joinClassroom(String(fd.get("code") || ""));
            if (result.id) redirect(`/classroom/${result.id}`);
          }}
          className="card space-y-2 p-5"
        >
          <h2 className="font-semibold text-navy">Gabung dengan kode</h2>
          <Input name="code" placeholder="Kode undangan" required />
          <Button type="submit" variant="outline">Gabung</Button>
        </form>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {classes.map((c) => (
          <Link key={c.id} href={`/classroom/${c.id}`}>
            <Card>
              <h2 className="font-semibold text-navy">{c.name}</h2>
              <p className="text-sm text-muted">{c.course} · {c.lecturer.name} · {c._count.members} mahasiswa</p>
              <p className="mt-1 text-xs">Kode: {c.inviteCode}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
