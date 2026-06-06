import OpenAI from "openai";
import type {
  AIProvider,
  AIProviderId,
  AIResponse,
  ChatMessage,
  StreamChunk,
} from "./types";
import { calculateCost } from "./pricing";

export interface OpenAICompatibleConfig {
  id: AIProviderId;
  apiKeyEnv: string;
  baseURL: string;
  models: string[];
  missingKeyMessage: string;
}

export function createOpenAICompatibleProvider(
  config: OpenAICompatibleConfig
): AIProvider {
  return {
    id: config.id,

    supportedModels() {
      return config.models;
    },

    estimateCost(model: string, inputTokens: number, outputTokens: number) {
      return calculateCost(model, inputTokens, outputTokens);
    },

    async generateResponse(messages: ChatMessage[], model: string) {
      return this.streamResponse(messages, model, () => {});
    },

    async streamResponse(
      messages: ChatMessage[],
      model: string,
      onChunk: (chunk: StreamChunk) => void | Promise<void>
    ): Promise<AIResponse> {
      const key = process.env[config.apiKeyEnv];
      if (!key) {
        const err = config.missingKeyMessage;
        await onChunk({ type: "error", error: err });
        throw new Error(err);
      }

      const client = new OpenAI({
        apiKey: key,
        baseURL: config.baseURL,
        timeout: 60_000,
        maxRetries: 2,
      });
      const start = Date.now();
      let fullContent = "";
      let inputTokens = 0;
      let outputTokens = 0;

      const stream = await client.chat.completions.create({
        model,
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
        stream: true,
        stream_options: { include_usage: true },
      });

      for await (const part of stream) {
        const delta = part.choices[0]?.delta?.content;
        if (delta) {
          fullContent += delta;
          await onChunk({ type: "delta", content: delta });
        }
        if (part.usage) {
          inputTokens = part.usage.prompt_tokens ?? inputTokens;
          outputTokens = part.usage.completion_tokens ?? outputTokens;
        }
      }

      const responseTimeMs = Date.now() - start;
      const usage = {
        inputTokens,
        outputTokens,
        totalTokens: inputTokens + outputTokens,
      };

      await onChunk({ type: "done", usage });

      return {
        content: fullContent,
        model,
        provider: config.id,
        usage,
        responseTimeMs,
        estimatedCostUsd: calculateCost(model, inputTokens, outputTokens),
      };
    },
  };
}
