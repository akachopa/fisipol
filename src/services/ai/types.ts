export type AIProviderName = "openai" | "gemini" | "anthropic" | "custom" | "mock";

export type AIMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type AIGenerateInput = {
  prompt: string;
  system?: string;
  context?: string;
  history?: AIMessage[];
  temperature?: number;
};

export type AIGenerateResult = {
  text: string;
  provider: AIProviderName;
  model: string;
  disclaimer: boolean;
};

export interface AIProvider {
  name: AIProviderName;
  generate(input: AIGenerateInput): Promise<AIGenerateResult>;
}
