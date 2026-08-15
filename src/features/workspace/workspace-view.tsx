/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Badge, Card, Progress } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { AssistantPanel } from "@/features/ai/assistant-panel";
import { ResearchPanel } from "@/features/research/research-panel";
import { createEvidence } from "@/features/evidence/actions";
import { addSurveyQuestion, seedDemoResponses, updateSurveyStatus } from "@/features/survey/actions";
import { assignQuote, createCode, createFinding, createInterview, createTheme } from "@/features/qualitative/actions";
import { addAlternative, addClaim, addCounter, addProblemNode, addStakeholder } from "@/features/policy/actions";
import { generateOutput } from "@/features/output/actions";
import { EVIDENCE_TYPES, OUTPUT_TYPES, WORKSPACE_TYPE_LABEL } from "@/lib/constants";
import { Bar, BarChart, CartesianGrid, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from "recharts";

const TABS = [
  { id: "ringkasan", label: "Ringkasan" },
  { id: "penelitian", label: "Penelitian" },
  { id: "evidence", label: "Evidence" },
  { id: "survei", label: "Survei" },
  { id: "kualitatif", label: "Kualitatif" },
  { id: "kuantitatif", label: "Kuantitatif" },
  { id: "policy", label: "Policy Studio" },
  { id: "argumen", label: "Argumentasi" },
  { id: "output", label: "Output" },
];

type WorkspaceData = any;

export function WorkspaceView({
  workspace,
  tab,
  stage,
}: {
  workspace: WorkspaceData;
  tab?: string;
  stage?: string;
  userName: string;
}) {
  const router = useRouter();
  const [active, setActive] = useState(tab || (workspace.type === "POLICY" ? "policy" : "penelitian"));
  const [draft, setDraft] = useState("");
  const [stageKey, setStageKey] = useState(stage || "TOPIC");

  function go(nextTab: string, nextStage?: string) {
    setActive(nextTab);
    if (nextStage) setStageKey(nextStage);
    const qs = new URLSearchParams({ tab: nextTab });
    if (nextStage) qs.set("stage", nextStage);
    router.replace(`/workspaces/${workspace.id}?${qs.toString()}`);
  }

  const survey = workspace.surveys?.[0];
  const quant = useMemo(() => buildQuant(survey), [survey]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Badge tone="accent">{WORKSPACE_TYPE_LABEL[workspace.type as keyof typeof WORKSPACE_TYPE_LABEL]}</Badge>
          <h1 className="mt-2 text-2xl font-semibold text-navy">{workspace.title}</h1>
          {workspace.issue && (
            <Link href={`/issues/${workspace.issue.slug}`} className="text-sm text-accent">
              Isu: {workspace.issue.title}
            </Link>
          )}
        </div>
        <div className="w-48">
          <p className="mb-1 text-xs text-muted">Progress</p>
          <Progress value={workspace.progress} />
        </div>
      </div>

      <div className="flex gap-2 overflow-auto">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => go(t.id)}
            className={`rounded-full px-3 py-1.5 text-sm whitespace-nowrap ${active === t.id ? "bg-navy text-white" : "bg-white text-slate-600"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
        <div className="min-w-0">
          {active === "ringkasan" && <Overview workspace={workspace} />}
          {active === "penelitian" && (
            <ResearchPanel
              workspaceId={workspace.id}
              sections={workspace.research?.sections ?? []}
              questions={workspace.research?.questions ?? []}
              stage={stageKey}
              onChangeStage={(s) => go("penelitian", s)}
              onContent={setDraft}
            />
          )}
          {active === "evidence" && <EvidencePanel workspace={workspace} />}
          {active === "survei" && <SurveyPanel workspace={workspace} survey={survey} />}
          {active === "kualitatif" && <QualPanel workspace={workspace} />}
          {active === "kuantitatif" && <QuantPanel data={quant} />}
          {active === "policy" && <PolicyPanel workspace={workspace} />}
          {active === "argumen" && <ArgumentPanel workspace={workspace} />}
          {active === "output" && <OutputPanel workspace={workspace} />}
        </div>
        <div className="hidden min-h-[640px] xl:block">
          <AssistantPanel workspaceId={workspace.id} stage={stageKey} currentContent={draft} onApply={setDraft} />
        </div>
      </div>
    </div>
  );
}

function Overview({ workspace }: { workspace: WorkspaceData }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <h3 className="font-semibold text-navy">Anggota</h3>
        <ul className="mt-3 space-y-1 text-sm">
          {workspace.members.map((m: any) => (
            <li key={m.id}>{m.user.name} · {m.role}</li>
          ))}
        </ul>
      </Card>
      <Card>
        <h3 className="font-semibold text-navy">Evidence & temuan</h3>
        <p className="mt-2 text-3xl font-semibold text-navy">{workspace.evidence.length}</p>
        <p className="text-sm text-muted">{workspace.findings.length} temuan tercatat</p>
      </Card>
      <Card className="md:col-span-2">
        <h3 className="font-semibold text-navy">Komentar</h3>
        <div className="mt-3 space-y-2 text-sm">
          {workspace.comments.map((c: any) => (
            <p key={c.id}><strong>{c.user.name}:</strong> {c.body}</p>
          ))}
          {!workspace.comments.length && <p className="text-muted">Belum ada komentar.</p>}
        </div>
      </Card>
    </div>
  );
}

function EvidencePanel({ workspace }: { workspace: WorkspaceData }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <form action={async (fd) => { await createEvidence(fd); }} className="card space-y-3 p-5">
        <h3 className="font-semibold text-navy">Tambah evidence</h3>
        <input type="hidden" name="workspaceId" value={workspace.id} />
        <div>
          <Label>Judul</Label>
          <Input name="title" required />
        </div>
        <div>
          <Label>Jenis</Label>
          <select name="type" className="h-10 w-full rounded-xl border border-line px-3 text-sm">
            {EVIDENCE_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div><Label>Sumber</Label><Input name="source" /></div>
          <div><Label>Tahun</Label><Input name="year" type="number" /></div>
        </div>
        <div><Label>Sitasi</Label><Input name="citation" placeholder="Penulis. (Tahun). Judul." /></div>
        <div><Label>Deskripsi / relevansi</Label><Textarea name="description" /></div>
        <Button type="submit">Simpan evidence</Button>
      </form>
      <div className="space-y-3">
        {workspace.evidence.map((e: any) => (
          <Card key={e.id}>
            <Badge>{e.type}</Badge>
            <p className="mt-2 font-medium text-navy">{e.title}</p>
            <p className="text-xs text-muted">{e.citation || e.source}</p>
            <p className="mt-2 text-sm">{e.description}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}

function SurveyPanel({ workspace, survey }: { workspace: WorkspaceData; survey: any }) {
  if (!survey) return <Card>Belum ada survei. Buat workspace bertipe Survey atau tambahkan dari menu Survey.</Card>;
  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-semibold text-navy">{survey.title}</h3>
            <p className="text-xs text-muted">Status: {survey.status} · {survey.responses.length} respons</p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => updateSurveyStatus(survey.id, "PUBLISHED")}>Publish</Button>
            <Button size="sm" variant="ghost" onClick={() => seedDemoResponses(survey.id)}>Isi demo responses</Button>
            <Link className="text-sm text-accent" href={`/s/${survey.slug}`}>Tautan publik</Link>
          </div>
        </div>
      </Card>
      <form action={async (fd) => { await addSurveyQuestion(survey.id, fd); }} className="card grid gap-3 p-5 md:grid-cols-2">
        <div className="md:col-span-2"><Label>Pertanyaan</Label><Input name="prompt" required /></div>
        <div>
          <Label>Tipe</Label>
          <select name="type" className="h-10 w-full rounded-xl border px-3 text-sm">
            <option value="LIKERT">Likert</option>
            <option value="MULTIPLE_CHOICE">Pilihan ganda</option>
            <option value="SHORT_ANSWER">Jawaban singkat</option>
            <option value="YES_NO">Ya/Tidak</option>
            <option value="NUMBER">Angka</option>
          </select>
        </div>
        <div>
          <Label>Opsi (JSON array)</Label>
          <Input name="options" defaultValue='["1","2","3","4","5"]' />
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="required" /> Wajib</label>
        <Button type="submit">Tambah pertanyaan</Button>
      </form>
      <div className="space-y-2">
        {survey.questions.map((q: any, i: number) => (
          <Card key={q.id} className="p-4">
            <p className="text-sm font-medium">{i + 1}. {q.prompt}</p>
            <p className="text-xs text-muted">{q.type} {q.required ? "· wajib" : ""}</p>
          </Card>
        ))}
      </div>
      <p className="text-xs text-muted">Workspace: {workspace.title}</p>
    </div>
  );
}

function QualPanel({ workspace }: { workspace: WorkspaceData }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <form action={(fd) => createInterview(workspace.id, fd)} className="card space-y-3 p-5">
        <h3 className="font-semibold text-navy">Wawancara / FGD</h3>
        <Input name="respondent" placeholder="Nama/inisial responden" required />
        <Input name="location" placeholder="Lokasi" />
        <Textarea name="transcript" placeholder="Tempel transkrip di sini" className="min-h-40" />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="consent" /> Informed consent</label>
        <Button type="submit">Simpan wawancara</Button>
      </form>
      <div className="space-y-3">
        <form action={(fd) => createCode(workspace.id, String(fd.get("name") || "Kode"))} className="card flex gap-2 p-4">
          <Input name="name" placeholder="Kode baru, mis. Kepercayaan" />
          <Button type="submit" size="sm">Buat kode</Button>
        </form>
        <form action={(fd) => createTheme(workspace.id, String(fd.get("name") || "Tema"))} className="card flex gap-2 p-4">
          <Input name="name" placeholder="Tema baru" />
          <Button type="submit" size="sm">Buat tema</Button>
        </form>
        <form
          action={(fd) =>
            assignQuote({
              workspaceId: workspace.id,
              text: String(fd.get("text") || ""),
              codeId: String(fd.get("codeId") || "") || undefined,
              interviewId: workspace.interviews[0]?.id,
            })
          }
          className="card space-y-2 p-4"
        >
          <Textarea name="text" placeholder="Kutipan yang dikode" />
          <select name="codeId" className="h-10 w-full rounded-xl border px-3 text-sm">
            {workspace.codes.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <Button type="submit" size="sm">Assign code</Button>
        </form>
        <form
          action={(fd) => createFinding(workspace.id, String(fd.get("title") || ""), String(fd.get("statement") || ""))}
          className="card space-y-2 p-4"
        >
          <Input name="title" placeholder="Judul temuan" />
          <Textarea name="statement" placeholder="Pernyataan temuan + rujukan kutipan" />
          <Button type="submit" size="sm">Simpan temuan</Button>
        </form>
      </div>
      <Card className="lg:col-span-2">
        <h3 className="font-semibold text-navy">Distribusi kode</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {workspace.codes.map((c: any) => (
            <Badge key={c.id}>{c.name} · {c.quotes.length}</Badge>
          ))}
        </div>
        <div className="mt-4 space-y-2">
          {workspace.findings.map((f: any) => (
            <div key={f.id} className="rounded-xl bg-slate-50 p-3 text-sm">
              <p className="font-medium text-navy">{f.title}</p>
              <p>{f.statement}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function buildQuant(survey: any) {
  if (!survey) return [];
  return survey.questions.slice(0, 4).map((q: any) => {
    const counts: Record<string, number> = {};
    for (const r of survey.responses) {
      const ans = r.answers?.find((a: any) => a.questionId === q.id)?.value ?? "—";
      counts[ans] = (counts[ans] || 0) + 1;
    }
    return { prompt: q.prompt, data: Object.entries(counts).map(([name, value]) => ({ name, value })) };
  });
}

function QuantPanel({ data }: { data: any[] }) {
  const colors = ["#10233f", "#6d28d9", "#0f766e", "#c2410c", "#1d4ed8"];
  if (!data.length) return <Card>Belum ada data survei untuk dianalisis. Publish survei lalu isi demo responses.</Card>;
  return (
    <div className="space-y-4">
      <p className="text-xs text-muted">AI dapat membantu interpretasi, tetapi angka di bawah berasal dari respons aktual.</p>
      {data.map((block) => (
        <Card key={block.prompt}>
          <h3 className="mb-3 text-sm font-semibold text-navy">{block.prompt}</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={block.data}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#6d28d9" radius={6} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={block.data} dataKey="value" nameKey="name" innerRadius={40} outerRadius={70}>
                    {block.data.map((_: any, i: number) => <Cell key={i} fill={colors[i % colors.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

function PolicyPanel({ workspace }: { workspace: WorkspaceData }) {
  const policy = workspace.policy;
  const nodes = policy?.nodes ?? [];
  return (
    <div className="space-y-4">
      <Card>
        <h3 className="font-semibold text-navy">Problem Tree</h3>
        <div className="mt-4 space-y-3">
          {["EFFECT", "PROBLEM", "CAUSE"].map((kind) => (
            <div key={kind}>
              <p className="text-xs uppercase text-muted">{kind === "EFFECT" ? "Dampak" : kind === "PROBLEM" ? "Masalah utama" : "Akar masalah"}</p>
              <div className="mt-1 flex flex-wrap gap-2">
                {nodes.filter((n: any) => n.kind === kind).map((n: any) => (
                  <span key={n.id} className="rounded-xl bg-navy px-3 py-2 text-sm text-white">{n.label}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <form action={(fd) => addProblemNode(workspace.id, String(fd.get("kind")), String(fd.get("label")))} className="mt-4 flex flex-wrap gap-2">
          <select name="kind" className="h-10 rounded-xl border px-3 text-sm">
            <option value="EFFECT">Dampak</option>
            <option value="PROBLEM">Masalah</option>
            <option value="CAUSE">Akar</option>
          </select>
          <Input name="label" placeholder="Tambah simpul" className="max-w-xs" />
          <Button type="submit" size="sm">Tambah</Button>
        </form>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h3 className="font-semibold text-navy">Stakeholder · Power vs Interest</h3>
          <div className="relative mt-4 h-64 rounded-xl border border-dashed border-line bg-slate-50">
            <span className="absolute left-2 top-2 text-[10px] text-muted">High influence</span>
            <span className="absolute bottom-2 left-2 text-[10px] text-muted">Low influence</span>
            <span className="absolute right-2 bottom-2 text-[10px] text-muted">High interest</span>
            {(policy?.stakeholders ?? []).map((s: any) => (
              <div
                key={s.id}
                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent px-2 py-1 text-[10px] text-white"
                style={{ left: `${s.interest}%`, top: `${100 - s.influence}%` }}
                title={s.name}
              >
                {s.name}
              </div>
            ))}
          </div>
          <form action={(fd) => addStakeholder(workspace.id, fd)} className="mt-3 grid grid-cols-2 gap-2">
            <Input name="name" placeholder="Nama aktor" required />
            <Input name="position" placeholder="Posisi" />
            <Input name="interest" type="number" placeholder="Interest 0-100" />
            <Input name="influence" type="number" placeholder="Influence 0-100" />
            <Button type="submit" size="sm" className="col-span-2">Tambah stakeholder</Button>
          </form>
        </Card>
        <Card>
          <h3 className="font-semibold text-navy">Alternatif kebijakan</h3>
          <div className="mt-3 space-y-2">
            {(policy?.alternatives ?? []).map((a: any) => (
              <div key={a.id} className="rounded-xl bg-slate-50 p-3 text-sm">
                <p className="font-medium">{a.title}</p>
                <p className="text-xs text-muted">Dampak {a.expectedImpact} · Kelayakan {a.feasibility} · Kesulitan {a.difficulty}</p>
              </div>
            ))}
          </div>
          <form action={(fd) => addAlternative(workspace.id, fd)} className="mt-3 space-y-2">
            <Input name="title" placeholder="Judul alternatif" required />
            <Textarea name="benefits" placeholder="Manfaat" />
            <Textarea name="risks" placeholder="Risiko" />
            <Button type="submit" size="sm">Tambah alternatif</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}

function ArgumentPanel({ workspace }: { workspace: WorkspaceData }) {
  return (
    <div className="space-y-4">
      <form
        action={async (fd) => { await addClaim(workspace.id, String(fd.get("tree") || "Argumen 1"), String(fd.get("claim") || "")); }}
        className="card space-y-2 p-5"
      >
        <h3 className="font-semibold text-navy">Claim → Evidence → Reasoning → Counter</h3>
        <Input name="tree" placeholder="Judul pohon argumen" />
        <Textarea name="claim" placeholder="Klaim utama" />
        <Button type="submit">Buat klaim</Button>
      </form>
      {workspace.arguments.map((tree: any) => (
        <Card key={tree.id}>
          <h3 className="font-semibold text-navy">{tree.title}</h3>
          {tree.claims.map((c: any) => (
            <div key={c.id} className="mt-3 rounded-xl bg-slate-50 p-3">
              <p className="text-sm font-medium">{c.statement}</p>
              <ul className="mt-2 list-disc pl-5 text-xs text-muted">
                {c.counters.map((x: any) => <li key={x.id}>{x.text}</li>)}
              </ul>
              <form action={(fd) => addCounter(c.id, String(fd.get("text") || ""), workspace.id)} className="mt-2 flex gap-2">
                <Input name="text" placeholder="Counter argument" />
                <Button size="sm" type="submit">Tambah</Button>
              </form>
            </div>
          ))}
        </Card>
      ))}
    </div>
  );
}

function OutputPanel({ workspace }: { workspace: WorkspaceData }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <h3 className="font-semibold text-navy">Generate dari konteks workspace</h3>
        <p className="mt-1 text-sm text-muted">Bukan satu prompt kosong. Output merangkai RQ, evidence, temuan, dan rekomendasi yang sudah ada.</p>
        <div className="mt-4 grid gap-2">
          {OUTPUT_TYPES.map((o) => (
            <Button key={o.value} variant="outline" onClick={() => generateOutput(workspace.id, o.value as never)}>
              {o.label}
            </Button>
          ))}
        </div>
      </Card>
      <div className="space-y-3">
        {workspace.publications.map((p: any) => (
          <Card key={p.id}>
            <Badge>{p.type}</Badge>
            <p className="mt-2 font-medium text-navy">{p.title}</p>
            <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap text-xs text-slate-600">{p.content}</pre>
          </Card>
        ))}
      </div>
    </div>
  );
}
