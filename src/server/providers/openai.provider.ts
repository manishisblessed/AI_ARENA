import OpenAI from "openai";
import type {
  AIProvider,
  AIResponse,
  ChatMessage,
  StreamChunk,
} from "./types";
import { calculateCost } from "./pricing";

export class OpenAIProvider implements AIProvider {
  readonly id = "openai" as const;

  private get client(): OpenAI | null {
    const key = process.env.OPENAI_API_KEY;
    if (!key) return null;
    return new OpenAI({ apiKey: key, timeout: 60_000, maxRetries: 2 });
  }

  supportedModels(): string[] {
    return ["gpt-4o", "gpt-4o-mini"];
  }

  estimateCost(model: string, inputTokens: number, outputTokens: number): number {
    return calculateCost(model, inputTokens, outputTokens);
  }

  async generateResponse(
    messages: ChatMessage[],
    model: string
  ): Promise<AIResponse> {
    let content = "";
    return this.streamResponse(messages, model, (chunk) => {
      if (chunk.type === "delta" && chunk.content) content += chunk.content;
      if (chunk.type === "error") throw new Error(chunk.error);
    }).then((res) => ({ ...res, content: res.content || content }));
  }

  async streamResponse(
    messages: ChatMessage[],
    model: string,
    onChunk: (chunk: StreamChunk) => void | Promise<void>
  ): Promise<AIResponse> {
    const client = this.client;
    if (!client) {
      const err = "OpenAI API key not configured";
      await onChunk({ type: "error", error: err });
      throw new Error(err);
    }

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
    const estimatedCostUsd = this.estimateCost(
      model,
      inputTokens,
      outputTokens
    );

    await onChunk({ type: "done", usage });

    return {
      content: fullContent,
      model,
      provider: this.id,
      usage,
      responseTimeMs,
      estimatedCostUsd,
    };
  }
}
