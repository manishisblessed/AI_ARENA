import type {
  AIProvider,
  AIResponse,
  ChatMessage,
  StreamChunk,
} from "./types";
import { calculateCost } from "./pricing";
import { withRetry } from "./retry";

const BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models";

interface GeminiUsage {
  promptTokenCount?: number;
  candidatesTokenCount?: number;
}

interface GeminiStreamChunk {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
  }>;
  usageMetadata?: GeminiUsage;
}

/**
 * Gemini provider using the REST streamGenerateContent endpoint directly.
 * The legacy @google/generative-ai SDK was prone to 503s; the REST endpoint
 * is more reliable. Thinking is disabled for faster, cheaper comparisons.
 */
export class GeminiProvider implements AIProvider {
  readonly id = "gemini" as const;

  private get apiKey(): string | null {
    return process.env.GOOGLE_GENERATIVE_AI_API_KEY ?? null;
  }

  supportedModels(): string[] {
    return ["gemini-2.5-flash", "gemini-2.5-pro"];
  }

  estimateCost(model: string, inputTokens: number, outputTokens: number): number {
    return calculateCost(model, inputTokens, outputTokens);
  }

  async generateResponse(
    messages: ChatMessage[],
    model: string
  ): Promise<AIResponse> {
    return this.streamResponse(messages, model, () => {});
  }

  async streamResponse(
    messages: ChatMessage[],
    model: string,
    onChunk: (chunk: StreamChunk) => void | Promise<void>
  ): Promise<AIResponse> {
    const key = this.apiKey;
    if (!key) {
      const err = "Google Gemini API key not configured";
      await onChunk({ type: "error", error: err });
      throw new Error(err);
    }

    const contents = messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    const url = `${BASE_URL}/${model}:streamGenerateContent?alt=sse&key=${key}`;
    const start = Date.now();

    const res = await withRetry(async () => {
      const r = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents,
          generationConfig: { thinkingConfig: { thinkingBudget: 0 } },
        }),
        signal: AbortSignal.timeout(60_000),
      });
      if (!r.ok) {
        const body = await r.text();
        throw new Error(
          `Gemini ${r.status}: ${body.slice(0, 200)}`
        );
      }
      return r;
    });

    let fullContent = "";
    let inputTokens = 0;
    let outputTokens = 0;

    const reader = res.body?.getReader();
    if (reader) {
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;
          const payload = trimmed.slice(5).trim();
          if (!payload || payload === "[DONE]") continue;

          try {
            const parsed = JSON.parse(payload) as GeminiStreamChunk;
            const text = parsed.candidates?.[0]?.content?.parts
              ?.map((p) => p.text ?? "")
              .join("");
            if (text) {
              fullContent += text;
              await onChunk({ type: "delta", content: text });
            }
            if (parsed.usageMetadata) {
              inputTokens =
                parsed.usageMetadata.promptTokenCount ?? inputTokens;
              outputTokens =
                parsed.usageMetadata.candidatesTokenCount ?? outputTokens;
            }
          } catch {
            // ignore malformed SSE lines
          }
        }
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
      provider: this.id,
      usage,
      responseTimeMs,
      estimatedCostUsd: this.estimateCost(model, inputTokens, outputTokens),
    };
  }
}
