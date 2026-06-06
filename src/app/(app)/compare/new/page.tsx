"use client";

import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { ModelSelector } from "@/components/compare/model-selector";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DEFAULT_COMPARISON_MODELS } from "@/config/models";
import type { ModelSelection } from "@/lib/validations/comparison";
import { useComparisonStore } from "@/stores/comparison.store";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { useSubscription } from "@/hooks/use-subscription";

interface Workspace {
  id: string;
  name: string;
  role: string;
}

export default function NewComparisonPage() {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");
  const [selectedModels, setSelectedModels] = useState<ModelSelection[]>(
    DEFAULT_COMPARISON_MODELS.map((m) => ({
      provider: m.provider,
      model: m.model,
    }))
  );
  const [submitting, setSubmitting] = useState(false);
  const { reset, setPrompt: setStorePrompt, initResponses, setComparisonId } =
    useComparisonStore();

  const { data: workspaces, isLoading } = useQuery({
    queryKey: ["workspaces"],
    queryFn: async () => {
      const res = await fetch("/api/workspaces");
      if (!res.ok) throw new Error("Failed to load workspaces");
      const json = await res.json();
      return json.workspaces as Workspace[];
    },
  });

  const workspaceId = workspaces?.[0]?.id;
  const { data: sub } = useSubscription();
  const planMax = sub?.limits.maxModelsPerComparison ?? 3;
  const promptsToday = sub?.usage.promptsToday ?? 0;
  const promptsLimit = sub?.usage.promptsLimit;

  const handleSubmit = async () => {
    if (!prompt.trim()) {
      toast.error("Enter a prompt");
      return;
    }
    if (selectedModels.length < 1) {
      toast.error("Select at least one model");
      return;
    }
    if (!workspaceId) {
      toast.error("No workspace available");
      return;
    }

    setSubmitting(true);
    reset();

    try {
      const res = await fetch("/api/comparisons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspaceId,
          prompt: prompt.trim(),
          models: selectedModels,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        toast.error(err.error ?? "Failed to create comparison");
        if (err.upgradeRequired) {
          toast.info("Upgrade your plan for higher limits", {
            action: {
              label: "View plans",
              onClick: () => router.push("/billing"),
            },
          });
        }
        return;
      }

      const { comparison } = await res.json();
      setStorePrompt(prompt.trim());
      setComparisonId(comparison.id);
      initResponses(
        comparison.modelResponses.map(
          (r: { id: string; provider: string; model: string }) => ({
            id: r.id,
            provider: r.provider,
            model: r.model,
          })
        )
      );
      router.push(`/compare/${comparison.id}`);
    } catch {
      toast.error("Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col overflow-y-auto">
      <div className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6 sm:py-8 md:px-8 md:py-10">
        <div className="mb-6 text-center sm:mb-8">
          <h1 className="text-xl font-bold text-zinc-100 sm:text-2xl">New Comparison</h1>
          <p className="mt-2 text-sm text-zinc-500 sm:text-base">
            One prompt. Multiple models. Side-by-side results.
          </p>
        </div>

        <div className="space-y-6">
          {promptsLimit != null && (
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 px-4 py-3 text-sm text-zinc-400">
              Daily usage:{" "}
              <span className="font-medium text-zinc-200">
                {promptsToday} / {promptsLimit}
              </span>{" "}
              prompts
              {promptsToday >= promptsLimit - 2 && promptsToday < promptsLimit && (
                <span className="ml-2 text-amber-400">· Almost at limit</span>
              )}
              {promptsToday >= promptsLimit && (
                <Link href="/billing" className="ml-2 text-violet-400 hover:underline">
                  Upgrade to Pro
                </Link>
              )}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="prompt">Your prompt</Label>
            <Textarea
              id="prompt"
              placeholder="Ask anything — compare GPT, Claude, Gemini & Grok…"
              className="min-h-[160px] text-base"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <Label>Select models</Label>
            <ModelSelector
              selected={selectedModels}
              onChange={setSelectedModels}
              planMax={planMax}
            />
          </div>

          {isLoading ? (
            <p className="text-sm text-zinc-500">Loading workspace…</p>
          ) : workspaceId ? (
            <p className="text-xs text-zinc-600">
              Workspace: {workspaces?.[0]?.name}
            </p>
          ) : (
            <p className="text-sm text-amber-400">
              No workspace found. Create one in Workspaces.
            </p>
          )}

          <Button
            size="lg"
            className="w-full"
            onClick={handleSubmit}
            disabled={submitting || !workspaceId}
          >
            <Sparkles className="h-5 w-5" />
            {submitting ? "Starting…" : "Generate Comparisons"}
          </Button>
        </div>
      </div>
    </div>
  );
}
