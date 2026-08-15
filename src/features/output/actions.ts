"use server";

import { revalidatePath } from "next/cache";
import type { PublicationType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { assertSameTenant } from "@/lib/tenant";
import { aiService } from "@/services/ai";

function assembleContext(input: {
  title: string;
  questions: string[];
  sections: { title: string; content: string }[];
  evidence: string[];
  findings: string[];
  stakeholders: string[];
  alternatives: string[];
}) {
  return [
    `Judul: ${input.title}`,
    input.questions.length ? `Research Question:\n- ${input.questions.join("\n- ")}` : "",
    input.sections.map((s) => `${s.title}:\n${s.content}`).join("\n\n"),
    input.evidence.length ? `Evidence:\n- ${input.evidence.join("\n- ")}` : "",
    input.findings.length ? `Findings:\n- ${input.findings.join("\n- ")}` : "",
    input.stakeholders.length ? `Stakeholder:\n- ${input.stakeholders.join("\n- ")}` : "",
    input.alternatives.length ? `Alternatif kebijakan:\n- ${input.alternatives.join("\n- ")}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

export async function generateOutput(workspaceId: string, type: PublicationType) {
  const user = await requireUser();
  const workspace = await prisma.workspace.findUnique({
    where: { id: workspaceId },
    include: {
      research: { include: { sections: true, questions: true } },
      evidence: true,
      findings: true,
      policy: { include: { stakeholders: true, alternatives: true } },
    },
  });
  if (!workspace) throw new Error("Workspace tidak ditemukan.");
  assertSameTenant(user, workspace.institutionId);

  const context = assembleContext({
    title: workspace.title,
    questions: workspace.research?.questions.map((q) => q.text) ?? [],
    sections: (workspace.research?.sections ?? [])
      .filter((s) => s.content)
      .map((s) => ({ title: s.title, content: s.content })),
    evidence: workspace.evidence.map((e) => `${e.title}${e.citation ? ` — ${e.citation}` : ""}`),
    findings: workspace.findings.map((f) => `${f.title}: ${f.statement}`),
    stakeholders: workspace.policy?.stakeholders.map((s) => `${s.name} (pengaruh ${s.influence}, kepentingan ${s.interest})`) ?? [],
    alternatives: workspace.policy?.alternatives.map((a) => a.title) ?? [],
  });

  const prompts: Record<string, string> = {
    POLICY_BRIEF: "Susun policy brief 800-1200 kata: ringkasan eksekutif, masalah, evidence, opsi, rekomendasi, risiko implementasi. Jangan menambah fakta di luar konteks.",
    RESEARCH_REPORT: "Susun kerangka laporan penelitian dari konteks workspace: pendahuluan, metode, temuan, pembahasan, kesimpulan, rekomendasi.",
    EXECUTIVE_SUMMARY: "Tulis ringkasan eksekutif 400 kata untuk pengambil kebijakan.",
    ACADEMIC_ARTICLE: "Susun draf kerangka artikel akademik IMRaD berdasarkan konteks, tandai bagian yang masih butuh evidence.",
    POPULAR_ARTICLE: "Tulis artikel populer yang jujur pada data, tanpa menyederhanakan secara menyesatkan.",
    CASE_STUDY: "Susun studi kasus kelas dari konteks ini.",
    PRESENTATION: "Buat outline presentasi 10 slide.",
    INFOGRAPHIC: "Buat naskah infografis: 6 poin visual + 1 kalimat kunci masing-masing.",
    RESEARCH_SUMMARY: "Ringkas riset dalam 1 halaman.",
    DATASET: "Tuliskan dokumentasi dataset: sumber, variabel, keterbatasan, etika.",
  };

  const result = await aiService.generate({
    prompt: `${prompts[type] || prompts.RESEARCH_SUMMARY}\n\n${context}`,
    workspaceId,
  });

  const publication = await prisma.publication.create({
    data: {
      institutionId: workspace.institutionId,
      workspaceId,
      title: `${type.replaceAll("_", " ")} — ${workspace.title}`,
      type,
      content: result.text,
      year: new Date().getFullYear(),
      createdById: user.id,
    },
  });

  await prisma.knowledgeItem.create({
    data: {
      institutionId: workspace.institutionId,
      workspaceId,
      title: publication.title,
      kind: type,
      summary: result.text.slice(0, 280),
      year: publication.year,
    },
  });

  revalidatePath(`/workspaces/${workspaceId}/outputs`);
  revalidatePath("/publications");
  return { id: publication.id };
}
