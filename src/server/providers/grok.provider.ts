import { createOpenAICompatibleProvider } from "./openai-compatible.provider";

export const grokProvider = createOpenAICompatibleProvider({
  id: "grok",
  apiKeyEnv: "XAI_API_KEY",
  baseURL: "https://api.x.ai/v1",
  models: ["grok-4.3"],
  missingKeyMessage: "xAI Grok API key not configured",
});
