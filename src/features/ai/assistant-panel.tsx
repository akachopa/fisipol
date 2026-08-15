"use client";

import { useState, useTransition } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { askAI, applyAIToSection, resolveAIAction } from "./actions";
import { AI_DISCLAIMER } from "@/lib/constants";

const ACTIONS = [
  { kind: "ask", label: "Ask AI" },
  { kind: "improve", label: "Improve" },
  { kind: "challenge", label: "Challenge This" },
  { kind: "weakness", label: "Find Weakness" },
  { kind: "alt", label: "Alternative Perspective" },
  { kind: "questions", label: "Generate Questions" },
  { kind: "explain", label: "Explain" },
  { kind: "simplify", label: "Simplify" },
];

export function AssistantPanel({
  workspaceId,
  stage,
  currentContent,
  onApply,
}: {
  workspaceId: string;
  stage?: string;
  currentContent?: string;
  onApply?: (text: string) => void;
}) {
  const [prompt, setPrompt] = useState("");
  const [text, setText] = useState("");
  const [actionId, setActionId] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function run(kind: string, extra?: string) {
    const message =
      extra ||
      prompt ||
      (kind === "challenge"
        ? `Challenge this:\n${currentContent || "Belum ada draf"}`
        : `Bantu tahap ${stage || "riset"}: ${currentContent || prompt || "mulai dari fenomena"}`);
    start(async () => {
      const result = await askAI({ workspaceId, prompt: `${kind}: ${message}`, kind, targetStage: stage });
      setText(result.text);
      setActionId(result.actionId);
    });
  }

  return (
    <aside className="flex h-full flex-col rounded-2xl border border-line bg-white">
      <div className="border-b border-line px-4 py-3">
        <p className="flex items-center gap-2 text-sm font-semibold text-navy">
          <Sparkles className="h-4 w-4 text-accent" /> AI Thinking Partner
        </p>
        <p className="mt-1 text-xs text-muted">Saran, bukan keputusan. Anda yang meneliti.</p>
      </div>
      <div className="flex flex-wrap gap-1.5 p-3">
        {ACTIONS.map((a) => (
          <button
            key={a.kind}
            type="button"
            onClick={() => run(a.kind)}
            className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] text-navy hover:bg-accent-soft"
          >
            {a.label}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-auto px-4 pb-3 text-sm whitespace-pre-wrap text-slate-700">
        {text ? (
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-accent">AI Generated Suggestion</p>
            {text}
          </div>
        ) : (
          <p className="text-muted">Tanyakan fenomena, minta ditantang, atau minta pertanyaan riset. AI tidak akan menulis seluruh penelitian sekaligus.</p>
        )}
      </div>
      {text && (
        <div className="flex flex-wrap gap-2 border-t border-line px-3 py-2">
          <Button size="sm" variant="outline" onClick={() => actionId && resolveAIAction(actionId, "ACCEPTED")}>Accept</Button>
          <Button size="sm" variant="ghost" onClick={() => actionId && resolveAIAction(actionId, "REJECTED")}>Reject</Button>
          <Button size="sm" variant="ghost" onClick={() => run("improve", text)}>Regenerate</Button>
          <Button
            size="sm"
            onClick={() => {
              onApply?.(text);
              if (stage) applyAIToSection(workspaceId, stage, text);
              if (actionId) resolveAIAction(actionId, "EDITED", text);
            }}
          >
            Masukkan ke draf
          </Button>
        </div>
      )}
      <div className="border-t border-line p-3">
        <Textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Contoh: Saya ingin meneliti rendahnya partisipasi politik anak muda di Bengkulu." className="min-h-20" />
        <Button className="mt-2 w-full" size="sm" disabled={pending} onClick={() => run("ask")}>
          {pending ? "Memikirkan..." : "Kirim ke partner"}
        </Button>
        <p className="mt-2 text-[11px] leading-4 text-muted">{AI_DISCLAIMER}</p>
      </div>
    </aside>
  );
}
