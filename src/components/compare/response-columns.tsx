"use client";

import { motion } from "framer-motion";
import { ResponseColumn } from "@/components/compare/response-column";
import { Skeleton } from "@/components/ui/skeleton";
import type { StreamedResponse } from "@/stores/comparison.store";

interface ResponseColumnsProps {
  responses: StreamedResponse[];
  isLoading: boolean;
  readOnly: boolean;
  isManualWinner: (provider: string, model: string) => boolean;
  isJudgeWinner: (provider: string, model: string) => boolean;
  onPickWinner?: (provider: string, model: string) => void;
}

export function ResponseColumns({
  responses,
  isLoading,
  readOnly,
  isManualWinner,
  isJudgeWinner,
  onPickWinner,
}: ResponseColumnsProps) {
  if (isLoading && responses.length === 0) {
    return (
      <div className="scroll-snap-x flex h-full gap-3 overflow-x-auto pb-2 md:overflow-visible">
        {[1, 2, 3].map((i) => (
          <Skeleton
            key={i}
            className="scroll-snap-item h-80 w-[min(85vw,300px)] shrink-0 md:min-w-[260px] md:flex-1"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="relative h-full min-h-0">
    <div className="scroll-snap-x flex h-full min-h-0 gap-3 overflow-x-auto pb-6 md:overflow-x-visible md:pb-0">
      <motion.div layout className="flex min-h-0 gap-3">
        {responses.map((response) => (
          <div
            key={response.responseId}
            className="scroll-snap-item w-[min(85vw,320px)] shrink-0 md:w-auto md:min-w-[260px] md:flex-1"
          >
            <ResponseColumn
              response={response}
              readOnly={readOnly}
              isWinner={isManualWinner(response.provider, response.model)}
              isJudgeWinner={isJudgeWinner(response.provider, response.model)}
              onPickWinner={readOnly ? undefined : onPickWinner}
            />
          </div>
        ))}
      </motion.div>
      <p className="pointer-events-none absolute bottom-0 left-0 right-0 text-center text-[10px] text-zinc-600 md:hidden">
        Swipe to compare models →
      </p>
    </div>
    </div>
  );
}
