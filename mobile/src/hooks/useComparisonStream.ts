import EventSource from "react-native-sse";
import { useEffect, useRef, useState } from "react";
import { API_URL } from "@/config/env";
import { authStore } from "@/stores/auth.store";

export interface StreamDelta {
  type: "delta" | "complete" | "error" | "init" | "status";
  comparisonId?: string;
  responseId?: string;
  provider?: string;
  model?: string;
  delta?: string;
  text?: string;
  status?: string;
  error?: string;
  metrics?: {
    responseTimeMs: number;
    tokenUsage: number;
    cost: number;
  };
}

export interface ResponseState {
  responseId: string;
  provider: string;
  model: string;
  content: string;
  status: "pending" | "streaming" | "completed" | "failed";
  error?: string | null;
  metrics?: {
    responseTimeMs: number;
    tokenUsage: number;
    cost: number;
  };
}

type ResponseMap = Record<string, ResponseState>;

export function useComparisonStream(
  comparisonId: string | null,
  initialResponses: Array<{ id: string; provider: string; model: string }>,
  options: { enabled: boolean }
) {
  const [responses, setResponses] = useState<ResponseMap>({});
  const [streaming, setStreaming] = useState(false);
  const sourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    setResponses(() => {
      const map: ResponseMap = {};
      for (const r of initialResponses) {
        map[r.id] = {
          responseId: r.id,
          provider: r.provider,
          model: r.model,
          content: "",
          status: "pending",
        };
      }
      return map;
    });
  }, [comparisonId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!options.enabled || !comparisonId) return;
    const token = authStore.getState().token;
    if (!token) return;

    const url = `${API_URL}/api/comparisons/${comparisonId}/stream`;
    const es = new EventSource(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      pollingInterval: 0,
    });
    sourceRef.current = es;
    setStreaming(true);

    es.addEventListener("message", (event) => {
      if (!event.data) return;
      try {
        const payload = JSON.parse(event.data) as StreamDelta;
        setResponses((prev) => {
          const next = { ...prev };
          const id = payload.responseId;
          if (!id) return prev;
          const existing = next[id] ?? {
            responseId: id,
            provider: payload.provider ?? "",
            model: payload.model ?? "",
            content: "",
            status: "pending" as const,
          };

          if (payload.type === "delta" && payload.delta) {
            next[id] = {
              ...existing,
              content: existing.content + payload.delta,
              status: "streaming",
            };
          } else if (payload.type === "complete") {
            next[id] = {
              ...existing,
              content: payload.text ?? existing.content,
              status: "completed",
              metrics: payload.metrics ?? existing.metrics,
            };
          } else if (payload.type === "error") {
            next[id] = {
              ...existing,
              status: "failed",
              error: payload.error,
            };
          }
          return next;
        });
      } catch {
        // Ignore malformed payloads
      }
    });

    es.addEventListener("error", () => {
      setStreaming(false);
    });

    es.addEventListener("close", () => {
      setStreaming(false);
    });

    return () => {
      es.removeAllEventListeners();
      es.close();
      sourceRef.current = null;
      setStreaming(false);
    };
  }, [comparisonId, options.enabled]);

  return {
    responses: Object.values(responses),
    streaming,
  };
}
