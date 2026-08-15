"use client";

import { Button } from "@/components/ui/button";
import { FieldHint, Input, Label, Textarea } from "@/components/ui/input";
import { createWorkspace } from "./actions";

const templates = [
  { type: "RESEARCH", title: "Research Project", desc: "Dari isu ke rumusan, metode, temuan, dan publikasi." },
  { type: "POLICY", title: "Policy Analysis", desc: "Problem tree, stakeholder, alternatif, dan brief." },
  { type: "SURVEY", title: "Survey", desc: "Rancang instrumen, kumpulkan respons, analisis sebaran." },
  { type: "CASE", title: "Case Study", desc: "Kasus kelas dengan aktor, timeline, dan pertanyaan diskusi." },
  { type: "CLASSROOM", title: "Classroom", desc: "Kelas, undangan mahasiswa, tugas, dan simulasi." },
];

export function NewWorkspaceForm({
  issues,
  defaultIssueId,
  defaultType,
}: {
  issues: { id: string; title: string }[];
  defaultIssueId?: string;
  defaultType?: string;
}) {
  return (
    <form action={async (fd) => { await createWorkspace(fd); }} className="card mt-6 space-y-4 p-6">
      <div>
        <Label>Judul workspace</Label>
        <Input name="title" required placeholder="Faktor partisipasi politik Generasi Z di Kota Bengkulu" />
        <FieldHint>Gunakan rumusan yang spesifik pada fenomena, lokasi, dan aktor — bukan judul yang terlalu luas.</FieldHint>
      </div>
      <div>
        <Label>Deskripsi singkat</Label>
        <Textarea name="description" placeholder="Mengapa workspace ini dibuat, dan keputusan apa yang ingin dibantu?" />
      </div>
      <div>
        <Label>Templat</Label>
        <div className="mt-2 grid gap-2">
          {templates.map((t) => (
            <label key={t.type} className="flex gap-3 rounded-xl border border-line p-3">
              <input type="radio" name="type" value={t.type} defaultChecked={(defaultType || "RESEARCH") === t.type} />
              <span>
                <span className="block font-medium text-navy">{t.title}</span>
                <span className="text-xs text-muted">{t.desc}</span>
              </span>
            </label>
          ))}
        </div>
      </div>
      <div>
        <Label>Kaitkan ke isu (opsional)</Label>
        <select name="issueId" defaultValue={defaultIssueId ?? ""} className="h-10 w-full rounded-xl border border-line px-3 text-sm">
          <option value="">Belum memilih isu</option>
          {issues.map((i) => (
            <option key={i.id} value={i.id}>{i.title}</option>
          ))}
        </select>
      </div>
      <Button type="submit">Buat dan mulai berpikir</Button>
    </form>
  );
}
