import type { AIProviderIdConstant } from "@/lib/constants/providers";

export type AIProviderId = AIProviderIdConstant;

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AIResponse {
  content: string;
  model: string;
  provider: AIProviderId;
  usage: {
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
  };
  responseTimeMs: number;
  estimatedCostUsd: number;
}

export interface StreamChunk {
  type: "delta" | "done" | "error";
  content?: string;
  usage?: AIResponse["usage"];
  error?: string;
}

export interface AIProvider {
  readonly id: AIProviderId;
  generateResponse(
    messages: ChatMessage[],
    model: string
  ): Promise<AIResponse>;
  streamResponse(
    messages: ChatMessage[],
    model: string,
    onChunk: (chunk: StreamChunk) => void | Promise<void>
  ): Promise<AIResponse>;
  estimateCost(
    model: string,
    inputTokens: number,
    outputTokens: number
  ): number;
  supportedModels(): string[];
}
