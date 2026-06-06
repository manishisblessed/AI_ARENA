import Anthropic from "@anthropic-ai/sdk";
import type {
  AIProvider,
  AIResponse,
  ChatMessage,
  StreamChunk,
} from "./types";
import { calculateCost } from "./pricing";

export class AnthropicProvider implements AIProvider {
  readonly id = "anthropic" as const;

  private get client(): Anthropic | null {
    const key = process.env.ANTHROPIC_API_KEY;
    if (!key) return null;
    return new Anthropic({ apiKey: key, timeout: 60_000, maxRetries: 2 });
  }

  supportedModels(): string[] {
    return ["claude-sonnet-4-6", "claude-haiku-4-5-20251001"];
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
    const client = this.client;
    if (!client) {
      const err = "Anthropic API key not configured";
      await onChunk({ type: "error", error: err });
      throw new Error(err);
    }

    const start = Date.now();
    let fullContent = "";
    let inputTokens = 0;
    let outputTokens = 0;

    const stream = client.messages.stream({
      model,
      max_tokens: 4096,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    });

    for await (const event of stream) {
      if (
        event.type === "content_block_delta" &&
        event.delta.type === "text_delta"
      ) {
        const text = event.delta.text;
        fullContent += text;
        await onChunk({ type: "delta", content: text });
      }
    }

    const finalMessage = await stream.finalMessage();
    inputTokens = finalMessage.usage.input_tokens;
    outputTokens = finalMessage.usage.output_tokens;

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
