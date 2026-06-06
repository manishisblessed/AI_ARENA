"use client";

import { create } from "zustand";

export interface StreamedResponse {
  responseId: string;
  provider: string;
  model: string;
  content: string;
  status: "pending" | "streaming" | "completed" | "failed";
  error?: string;
  metrics?: {
    responseTimeMs: number;
    tokenUsage: number;
    cost: number;
  };
}

interface ComparisonState {
  comparisonId: string | null;
  prompt: string;
  responses: Record<string, StreamedResponse>;
  comparisonStatus: string | null;
  setComparisonId: (id: string | null) => void;
  setPrompt: (prompt: string) => void;
  initResponses: (
    items: Array<{ id: string; provider: string; model: string }>
  ) => void;
  appendDelta: (responseId: string, content: string) => void;
  markDone: (
    responseId: string,
    metrics: StreamedResponse["metrics"]
  ) => void;
  markError: (responseId: string, error: string) => void;
  hydrateResponse: (
    responseId: string,
    data: {
      content: string;
      status: StreamedResponse["status"];
      metrics?: StreamedResponse["metrics"];
      error?: string;
    }
  ) => void;
  setComparisonStatus: (status: string) => void;
  reset: () => void;
}

export const useComparisonStore = create<ComparisonState>((set) => ({
  comparisonId: null,
  prompt: "",
  responses: {},
  comparisonStatus: null,

  setComparisonId: (id) => set({ comparisonId: id }),

  setPrompt: (prompt) => set({ prompt }),

  initResponses: (items) => {
    const responses: Record<string, StreamedResponse> = {};
    for (const item of items) {
      responses[item.id] = {
        responseId: item.id,
        provider: item.provider,
        model: item.model,
        content: "",
        status: "pending",
      };
    }
    set({ responses });
  },

  appendDelta: (responseId, content) =>
    set((state) => {
      const current = state.responses[responseId];
      if (!current) return state;
      return {
        responses: {
          ...state.responses,
          [responseId]: {
            ...current,
            content: current.content + content,
            status: "streaming",
          },
        },
      };
    }),

  markDone: (responseId, metrics) =>
    set((state) => {
      const current = state.responses[responseId];
      if (!current) return state;
      return {
        responses: {
          ...state.responses,
          [responseId]: {
            ...current,
            status: "completed",
            metrics,
          },
        },
      };
    }),

  markError: (responseId, error) =>
    set((state) => {
      const current = state.responses[responseId];
      if (!current) return state;
      return {
        responses: {
          ...state.responses,
          [responseId]: {
            ...current,
            status: "failed",
            error,
          },
        },
      };
    }),

  hydrateResponse: (responseId, data) =>
    set((state) => {
      const current = state.responses[responseId];
      if (!current) return state;
      return {
        responses: {
          ...state.responses,
          [responseId]: {
            ...current,
            content: data.content,
            status: data.status,
            metrics: data.metrics,
            error: data.error,
          },
        },
      };
    }),

  setComparisonStatus: (status) => set({ comparisonStatus: status }),

  reset: () =>
    set({
      comparisonId: null,
      prompt: "",
      responses: {},
      comparisonStatus: null,
    }),
}));
