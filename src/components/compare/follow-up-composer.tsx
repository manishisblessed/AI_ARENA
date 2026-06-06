"use client";

import { useState } from "react";
import { Loader2, SendHorizonal } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FollowUpComposerProps {
  onSend: (prompt: string) => Promise<void>;
  disabled?: boolean;
}

export function FollowUpComposer({ onSend, disabled }: FollowUpComposerProps) {
  const [value, setValue] = useState("");
  const [sending, setSending] = useState(false);

  const submit = async () => {
    const trimmed = value.trim();
    if (!trimmed || sending) return;
    setSending(true);
    try {
      await onSend(trimmed);
      setValue("");
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void submit();
    }
  };

  return (
    <div className="shrink-0 border-t border-zinc-800/80 bg-zinc-950/60 px-4 py-3 backdrop-blur sm:px-6">
      <div className="mx-auto flex max-w-4xl items-end gap-2">
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          disabled={disabled || sending}
          placeholder="Ask a follow-up — all models keep the conversation context…"
          aria-label="Follow-up message"
          className="max-h-40 min-h-[44px] flex-1 resize-none rounded-xl border border-zinc-800 bg-zinc-900/80 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-violet-500/50 focus:outline-none focus:ring-1 focus:ring-violet-500/30 disabled:opacity-50"
        />
        <Button
          onClick={() => void submit()}
          disabled={disabled || sending || !value.trim()}
          className="h-11 shrink-0"
          aria-label="Send follow-up"
        >
          {sending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <SendHorizonal className="h-4 w-4" />
          )}
        </Button>
      </div>
      <p className="mx-auto mt-1.5 max-w-4xl text-[11px] text-zinc-600">
        Press Enter to send · Shift+Enter for a new line
      </p>
    </div>
  );
}
