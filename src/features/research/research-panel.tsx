"use client";

import { useEffect, useState, useTransition } from "react";
import { RESEARCH_STAGES } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/card";
import { saveSection, setSectionStatus, addResearchQuestion } from "./actions";
import type { ResearchStage } from "@prisma/client";

type Section = {
  stage: ResearchStage;
  title: string;
  content: string;
  guidance: string | null;
  example: string | null;
  status: string;
};

export function ResearchPanel({
  workspaceId,
  sections,
  questions,
  stage,
  onChangeStage,
  onContent,
}: {
  workspaceId: string;
  sections: Section[];
  questions: { id: string; text: string; kind: string }[];
  stage?: string;
  onChangeStage: (stage: string) => void;
  onContent: (content: string) => void;
}) {
  const current = (stage as ResearchStage) || "TOPIC";
  const meta = RESEARCH_STAGES.find((s) => s.key === current) ?? RESEARCH_STAGES[0];
  const section = sections.find((s) => s.stage === current);
  const [content, setContent] = useState(section?.content ?? "");
  const [seenStage, setSeenStage] = useState(current);
  const [pending, start] = useTransition();
  const [saved, setSaved] = useState(false);

  if (current !== seenStage) {
    setSeenStage(current);
    setContent(section?.content ?? "");
    onContent(section?.content ?? "");
  }

  function updateContent(next: string) {
    setContent(next);
    onContent(next);
  }

  useEffect(() => {
    const t = setTimeout(() => {
      if (content !== (section?.content ?? "")) {
        start(async () => {
          await saveSection(workspaceId, current, content);
          setSaved(true);
          setTimeout(() => setSaved(false), 1500);
        });
      }
    }, 1200);
    return () => clearTimeout(t);
  }, [content, current, section?.content, workspaceId]);

  return (
    <div className="grid gap-4 lg:grid-cols-[220px_1fr]">
      <ol className="card max-h-[70vh] space-y-1 overflow-auto p-3">
        {RESEARCH_STAGES.map((s, i) => {
          const filled = sections.find((x) => x.stage === s.key)?.content;
          return (
            <li key={s.key}>
              <button
                type="button"
                onClick={() => onChangeStage(s.key)}
                className={`w-full rounded-xl px-3 py-2 text-left text-xs ${current === s.key ? "bg-navy text-white" : "hover:bg-slate-50"}`}
              >
                <span className="mr-2 opacity-60">{i + 1}.</span>
                {s.short}
                {filled ? <span className="ml-1">·</span> : null}
              </button>
            </li>
          );
        })}
      </ol>
      <div className="card p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wide text-accent">Tahap penelitian</p>
            <h2 className="text-xl font-semibold text-navy">{meta.label}</h2>
            <p className="mt-2 text-sm text-muted">{meta.prompt}</p>
            <p className="mt-1 text-xs text-slate-500">Contoh: {meta.example}</p>
          </div>
          <Badge tone={section?.status === "ACCEPTED" ? "green" : "slate"}>{section?.status ?? "EMPTY"}</Badge>
        </div>
        <Textarea
          className="mt-4 min-h-56"
          value={content}
          onChange={(e) => updateContent(e.target.value)}
          placeholder="Tulis pemikiran Anda di sini. AI bisa membantu, tetapi draf ini milik Anda."
        />
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" disabled={pending} onClick={() => start(async () => { await saveSection(workspaceId, current, content); })}>
            {pending ? "Menyimpan..." : "Simpan"}
          </Button>
          <Button size="sm" variant="outline" onClick={() => setSectionStatus(workspaceId, current, "ACCEPTED")}>
            Tandai diterima
          </Button>
          {saved && <span className="self-center text-xs text-success">Tersimpan otomatis</span>}
        </div>

        {current === "RESEARCH_QUESTION" && (
          <form
            className="mt-6 border-t border-line pt-4"
            action={(formData) => addResearchQuestion(workspaceId, String(formData.get("text") || ""), "utama")}
          >
            <p className="text-sm font-medium text-navy">Daftar research question</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {questions.map((q) => (
                <li key={q.id}>{q.text}</li>
              ))}
            </ul>
            <div className="mt-3 flex gap-2">
              <input name="text" className="h-10 flex-1 rounded-xl border border-line px-3 text-sm" placeholder="Tambah pertanyaan" />
              <Button size="sm" type="submit">Tambah</Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
