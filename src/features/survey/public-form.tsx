"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { submitSurveyResponse } from "./actions";

export function PublicSurveyForm({
  slug,
  title,
  description,
  questions,
}: {
  slug: string;
  title: string;
  description: string | null;
  questions: { id: string; prompt: string; type: string; required: boolean }[];
}) {
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (done) {
    return (
      <div className="mx-auto max-w-xl card p-8 text-center">
        <h1 className="text-2xl font-semibold text-navy">Terima kasih</h1>
        <p className="mt-2 text-muted">Respons Anda telah tersimpan dan akan dianalisis bersama evidence lain.</p>
      </div>
    );
  }

  return (
    <form
      className="mx-auto max-w-xl card space-y-4 p-8"
      action={async (formData) => {
        const answers: Record<string, string> = {};
        for (const [k, v] of formData.entries()) {
          if (k.startsWith("q_")) answers[k.slice(2)] = String(v);
        }
        const result = await submitSurveyResponse(slug, answers, {
          respondent: String(formData.get("respondent") || ""),
          location: String(formData.get("location") || ""),
        });
        if (result.error) setError(result.error);
        else setDone(true);
      }}
    >
      <h1 className="text-2xl font-semibold text-navy">{title}</h1>
      <p className="text-sm text-muted">{description}</p>
      <div>
        <Label>Nama / ID responden (opsional)</Label>
        <Input name="respondent" />
      </div>
      <div>
        <Label>Lokasi</Label>
        <Input name="location" />
      </div>
      {questions.map((q) => (
        <div key={q.id}>
          <Label>{q.prompt}{q.required ? " *" : ""}</Label>
          {q.type === "PARAGRAPH" ? (
            <Textarea name={`q_${q.id}`} required={q.required} />
          ) : q.type === "YES_NO" ? (
            <select name={`q_${q.id}`} className="h-10 w-full rounded-xl border px-3 text-sm" required={q.required}>
              <option value="Ya">Ya</option>
              <option value="Tidak">Tidak</option>
            </select>
          ) : q.type === "LIKERT" || q.type === "SCALE" ? (
            <select name={`q_${q.id}`} className="h-10 w-full rounded-xl border px-3 text-sm" required={q.required}>
              {[1, 2, 3, 4, 5].map((n) => <option key={n} value={String(n)}>{n}</option>)}
            </select>
          ) : (
            <Input name={`q_${q.id}`} required={q.required} />
          )}
        </div>
      ))}
      {error && <p className="text-sm text-danger">{error}</p>}
      <Button type="submit">Kirim respons</Button>
    </form>
  );
}
