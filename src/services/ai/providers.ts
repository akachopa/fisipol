import type { AIGenerateInput, AIGenerateResult, AIProvider, AIProviderName } from "./types";

async function postJson(url: string, headers: Record<string, string>, body: unknown) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`AI provider error (${res.status}): ${err.slice(0, 280)}`);
  }
  return res.json();
}

export function openaiProvider(apiKey: string, model: string): AIProvider {
  return {
    name: "openai",
    async generate(input: AIGenerateInput): Promise<AIGenerateResult> {
      const data = await postJson(
        "https://api.openai.com/v1/chat/completions",
        { Authorization: `Bearer ${apiKey}` },
        {
          model: model || "gpt-4o-mini",
          temperature: input.temperature ?? 0.4,
          messages: [
            ...(input.system ? [{ role: "system", content: input.system }] : []),
            ...(input.history ?? []),
            { role: "user", content: input.context ? `${input.prompt}\n\n${input.context}` : input.prompt },
          ],
        },
      );
      return {
        text: data.choices?.[0]?.message?.content ?? "",
        provider: "openai",
        model: model || "gpt-4o-mini",
        disclaimer: true,
      };
    },
  };
}

export function anthropicProvider(apiKey: string, model: string): AIProvider {
  return {
    name: "anthropic",
    async generate(input: AIGenerateInput): Promise<AIGenerateResult> {
      const data = await postJson(
        "https://api.anthropic.com/v1/messages",
        {
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        },
        {
          model: model || "claude-3-5-sonnet-latest",
          max_tokens: 1400,
          system: input.system,
          messages: [
            ...(input.history ?? []).filter((m) => m.role !== "system"),
            { role: "user", content: input.context ? `${input.prompt}\n\n${input.context}` : input.prompt },
          ],
        },
      );
      return {
        text: data.content?.[0]?.text ?? "",
        provider: "anthropic",
        model: model || "claude-3-5-sonnet-latest",
        disclaimer: true,
      };
    },
  };
}

export function geminiProvider(apiKey: string, model: string): AIProvider {
  return {
    name: "gemini",
    async generate(input: AIGenerateInput): Promise<AIGenerateResult> {
      const used = model || "gemini-2.0-flash";
      const data = await postJson(
        `https://generativelanguage.googleapis.com/v1beta/models/${used}:generateContent?key=${apiKey}`,
        {},
        {
          contents: [
            {
              role: "user",
              parts: [{ text: [input.system, input.context, input.prompt].filter(Boolean).join("\n\n") }],
            },
          ],
        },
      );
      return {
        text: data.candidates?.[0]?.content?.parts?.[0]?.text ?? "",
        provider: "gemini",
        model: used,
        disclaimer: true,
      };
    },
  };
}

export function customProvider(apiKey: string, model: string): AIProvider {
  const endpoint = process.env.AI_CUSTOM_URL;
  if (!endpoint) {
    throw new Error("AI_CUSTOM_URL belum diatur.");
  }
  return {
    name: "custom",
    async generate(input: AIGenerateInput): Promise<AIGenerateResult> {
      const data = await postJson(
        endpoint,
        apiKey ? { Authorization: `Bearer ${apiKey}` } : {},
        { model, ...input },
      );
      return {
        text: data.text ?? data.content ?? JSON.stringify(data),
        provider: "custom",
        model,
        disclaimer: true,
      };
    },
  };
}

export function resolveProviderName(raw?: string | null): AIProviderName {
  const value = (raw || process.env.AI_PROVIDER || "mock").toLowerCase();
  if (value === "openai" || value === "gemini" || value === "anthropic" || value === "custom") {
    return value;
  }
  return "mock";
}
