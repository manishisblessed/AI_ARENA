import { apiRequest } from "./client";
import type { AIProviderId } from "@/config/providers";

export interface ModelSelection {
  provider: AIProviderId;
  model: string;
}

export interface ModelResponse {
  id: string;
  provider: string;
  model: string;
  status: string;
  response: string | null;
  error: string | null;
  responseTime: number | null;
  tokenUsage: number | null;
  cost: number | null;
}

export interface Comparison {
  id: string;
  status: string;
  createdAt?: string;
  prompt: { content: string };
  modelResponses: ModelResponse[];
  aiJudgement?: {
    winnerProvider: string;
    winnerModel: string;
    score: number | string;
    reasoning: string;
    rankings: Array<{ provider: string; model: string; score: number }>;
  } | null;
  manualSelection?: { provider: string; model: string } | null;
}

interface ListWorkspacesResponse {
  workspaces: Array<{ id: string; name: string; role: string }>;
}

export function listWorkspaces() {
  return apiRequest<ListWorkspacesResponse>("/api/workspaces");
}

interface CreateComparisonResponse {
  comparison: Comparison;
}

export function createComparison(
  workspaceId: string,
  prompt: string,
  models: ModelSelection[]
) {
  return apiRequest<CreateComparisonResponse>("/api/comparisons", {
    method: "POST",
    body: { workspaceId, prompt, models },
  });
}

export function getComparison(id: string) {
  return apiRequest<{ comparison: Comparison }>(`/api/comparisons/${id}`);
}

export interface HistoryItem {
  id: string;
  status: string;
  createdAt: string;
  prompt: { content: string };
  modelResponses: Array<{
    provider: string;
    model: string;
    tokenUsage?: number | null;
    cost?: number | null;
  }>;
}

interface HistoryResponse {
  comparisons: HistoryItem[];
  pagination: {
    page: number;
    total: number;
    totalPages: number;
  };
}

export function listHistory(workspaceId: string, page = 1, limit = 20) {
  const params = new URLSearchParams({
    workspaceId,
    page: String(page),
    limit: String(limit),
  });
  return apiRequest<HistoryResponse>(`/api/history?${params}`);
}

interface SubscriptionResponse {
  subscription: {
    plan: string;
    planDetails?: { name: string; priceLabel: string };
    limits: { maxModelsPerComparison: number; aiJudge: boolean; exports: boolean };
    usage: { promptsToday: number; promptsLimit: number | null };
  };
}

export function getSubscription() {
  return apiRequest<SubscriptionResponse>("/api/billing/subscription");
}
