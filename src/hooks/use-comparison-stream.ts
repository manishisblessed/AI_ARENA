"use client";

import { useCallback, useRef } from "react";
import type { SSEEvent } from "@/server/services/comparison.service";
import { useComparisonStore } from "@/stores/comparison.store";

export function useComparisonStream() {
  const eventSourceRef = useRef<EventSource | null>(null);
  const {
    appendDelta,
    markDone,
    markError,
    setComparisonStatus,
  } = useComparisonStore();

  const stop = useCallback(() => {
    eventSourceRef.current?.close();
    eventSourceRef.current = null;
  }, []);

  const start = useCallback(
    (comparisonId: string) => {
      stop();

      const es = new EventSource(`/api/comparisons/${comparisonId}/stream`);
      eventSourceRef.current = es;

      es.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data) as SSEEvent;

          if (data.type === "delta") {
            appendDelta(data.responseId, data.content);
          } else if (data.type === "done") {
            markDone(data.responseId, data.metrics);
          } else if (data.type === "error" && data.responseId) {
            markError(data.responseId, data.error);
          } else if (data.type === "comparison-complete") {
            setComparisonStatus(data.status);
            es.close();
          }
        } catch {
          console.error("Failed to parse SSE event");
        }
      };

      es.onerror = () => {
        es.close();
        setComparisonStatus("FAILED");
      };
    },
    [appendDelta, markDone, markError, setComparisonStatus, stop]
  );

  return { start, stop };
}
