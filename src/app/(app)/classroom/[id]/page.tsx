import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { assertSameTenant } from "@/lib/tenant";
import { Badge, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { createAssignment, createCaseStudy, submitAssignment } from "@/features/classroom/actions";
import { parseJson } from "@/lib/utils";

export default async function ClassroomDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const classroom = await prisma.classroom.findUnique({
    where: { id },
    include: {
      lecturer: true,
      members: { include: { user: true } },
      cases: { include: { roles: true } },
      assignments: { include: { submissions: true } },
    },
  });
  if (!classroom) notFound();
  assertSameTenant(user, classroom.institutionId);

  return (
    <div className="space-y-4">
      <div>
        <Badge>Kode {classroom.inviteCode}</Badge>
        <h1 className="mt-2 text-2xl font-semibold text-navy">{classroom.name}</h1>
        <p className="text-sm text-muted">{classroom.course} · {classroom.lecturer.name}</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="font-semibold text-navy">Mahasiswa</h2>
          <ul className="mt-2 text-sm">
            {classroom.members.map((m) => <li key={m.id}>{m.user.name}</li>)}
          </ul>
        </Card>
        <form action={async (fd) => { "use server"; await createCaseStudy(id, fd); }} className="card space-y-2 p-5">
          <h2 className="font-semibold text-navy">Studi kasus baru</h2>
          <Input name="title" placeholder="Judul kasus" required />
          <Textarea name="background" placeholder="Latar belakang" />
          <Textarea name="problem" placeholder="Masalah" />
          <Input name="actors" defaultValue='["Pemerintah","Pedagang","Investor","Masyarakat","Media","Akademisi"]' />
          <Button type="submit" size="sm">Buat kasus</Button>
        </form>
      </div>
      {classroom.cases.map((cs) => (
        <Card key={cs.id}>
          <h2 className="font-semibold text-navy">{cs.title}</h2>
          <p className="mt-2 text-sm">{cs.problem}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {parseJson<string[]>(cs.actors, []).map((a) => <Badge key={a}>{a}</Badge>)}
          </div>
          <div className="mt-3 grid gap-2 md:grid-cols-3">
            {cs.roles.map((r) => (
              <div key={r.id} className="rounded-xl bg-slate-50 p-3 text-xs">
                <p className="font-semibold">{r.name}</p>
                <p>{r.objective}</p>
              </div>
            ))}
          </div>
        </Card>
      ))}
      <form action={async (fd) => { "use server"; await createAssignment(id, fd); }} className="card space-y-2 p-5">
        <h2 className="font-semibold text-navy">Tugas</h2>
        <Input name="title" placeholder="Judul tugas" required />
        <Textarea name="description" placeholder="Instruksi" />
        <Button type="submit" size="sm">Terbitkan tugas</Button>
      </form>
      {classroom.assignments.map((a) => (
        <Card key={a.id}>
          <h3 className="font-medium text-navy">{a.title}</h3>
          <p className="text-sm text-muted">{a.description}</p>
          <p className="mt-1 text-xs">{a.submissions.length} pengumpulan</p>
          <form action={async (fd) => { "use server"; await submitAssignment(a.id, String(fd.get("content") || "")); }} className="mt-3 space-y-2">
            <Textarea name="content" placeholder="Jawaban / unggahan teks" />
            <Button size="sm" type="submit">Kumpulkan</Button>
          </form>
        </Card>
      ))}
    </div>
  );
}
