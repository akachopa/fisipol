import { AI_DISCLAIMER } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { mockProvider } from "./mock";
import {
  anthropicProvider,
  customProvider,
  geminiProvider,
  openaiProvider,
  resolveProviderName,
} from "./providers";
import type { AIGenerateInput, AIGenerateResult, AIProvider } from "./types";

const SYSTEM_PROMPT = `Anda adalah thinking partner untuk peneliti ilmu sosial-politik di FISIPOL Research & Policy Lab.
Anda TIDAK menggantikan peneliti dan TIDAK menulis seluruh penelitian sekaligus.
Gaya: guided, kritis, kontekstual, berbasis bukti.
Bahasa: Indonesia akademik yang jelas.
Selalu:
- ajukan pertanyaan klarifikasi jika konteks kurang
- tautkan saran ke evidence jika tersedia
- tunjukkan asumsi, bias, dan penjelasan alternatif
- jangan mengklaim kepastian
Akhiri saran substantif dengan pengingat bahwa validasi akademik tetap pada peneliti.`;

function getProvider(): AIProvider {
  const name = resolveProviderName();
  const key = process.env.AI_API_KEY || "";
  const model = process.env.AI_MODEL || "";
  if (!key || name === "mock") return mockProvider;
  if (name === "openai") return openaiProvider(key, model);
  if (name === "gemini") return geminiProvider(key, model);
  if (name === "anthropic") return anthropicProvider(key, model);
  if (name === "custom") return customProvider(key, model);
  return mockProvider;
}

async function buildWorkspaceContext(workspaceId?: string | null) {
  if (!workspaceId) return "";
  const workspace = await prisma.workspace.findUnique({
    where: { id: workspaceId },
    include: {
      issue: true,
      research: { include: { sections: true, questions: true } },
      evidence: { take: 12, orderBy: { createdAt: "desc" } },
      findings: { take: 8 },
      policy: { include: { stakeholders: true, alternatives: true } },
    },
  });
  if (!workspace) return "";

  const evidenceHits = workspace.evidence
    .map((e) => `- [${e.type}] ${e.title}${e.citation ? ` (${e.citation})` : ""}`)
    .join("\n");

  const sections = workspace.research?.sections
    .filter((s) => s.content)
    .map((s) => `### ${s.title}\n${s.content.slice(0, 400)}`)
    .join("\n\n");

  return [
    `Workspace: ${workspace.title}`,
    workspace.issue ? `Isu: ${workspace.issue.title}` : "",
    workspace.research?.questions?.length
      ? `RQ: ${workspace.research.questions.map((q) => q.text).join(" | ")}`
      : "",
    sections ? `Bagian terisi:\n${sections}` : "",
    evidenceHits ? `Evidence:\n${evidenceHits}` : "Evidence: belum ada",
    workspace.findings.length
      ? `Temuan: ${workspace.findings.map((f) => f.title).join("; ")}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");
}

function simpleRetrieve(query: string, context: string) {
  const words = query.toLowerCase().split(/\W+/).filter((w) => w.length > 3);
  const lines = context.split("\n").filter((line) => {
    const hay = line.toLowerCase();
    return words.some((w) => hay.includes(w));
  });
  return lines.slice(0, 16).join("\n");
}

async function run(input: AIGenerateInput & { workspaceId?: string }): Promise<AIGenerateResult> {
  const provider = getProvider();
  const rawContext = await buildWorkspaceContext(input.workspaceId);
  const retrieved = simpleRetrieve(input.prompt, rawContext);
  const context = [retrieved || rawContext, input.context].filter(Boolean).join("\n\n");
  const result = await provider.generate({
    ...input,
    system: input.system || SYSTEM_PROMPT,
    context,
  });
  if (!result.text.includes("tanggung jawab peneliti") && !result.text.includes(AI_DISCLAIMER)) {
    result.text = `${result.text}\n\n> ${AI_DISCLAIMER}`;
  }
  return result;
}

export const aiService = {
  generate: run,
  analyze: (input: AIGenerateInput & { workspaceId?: string }) =>
    run({ ...input, prompt: `Analisis secara kritis:\n${input.prompt}` }),
  chat: run,
  summarize: (input: AIGenerateInput & { workspaceId?: string }) =>
    run({ ...input, prompt: `Ringkas secara akademik, jangan menambahkan klaim baru:\n${input.prompt}` }),
  extract: (input: AIGenerateInput & { workspaceId?: string }) =>
    run({ ...input, prompt: `Ekstrak konsep, aktor, dan evidence dari teks berikut:\n${input.prompt}` }),
};
