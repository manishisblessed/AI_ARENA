"use client";

import { MODELS_BY_PROVIDER } from "@/config/models";
import { PROVIDER_LIST } from "@/config/providers";
import type { ModelSelection } from "@/lib/validations/comparison";
import { Checkbox } from "@/components/ui/checkbox";
import { ProviderIcon } from "@/components/compare/provider-icon";
import { cn } from "@/lib/utils";
interface ModelSelectorProps {
  selected: ModelSelection[];
  onChange: (models: ModelSelection[]) => void;
  max?: number;
  planMax?: number;
}

export function ModelSelector({
  selected,
  onChange,
  max = 6,
  planMax,
}: ModelSelectorProps) {
  const effectiveMax = planMax != null ? Math.min(max, planMax) : max;
  const toggle = (model: ModelSelection) => {
    const exists = selected.some(
      (s) => s.provider === model.provider && s.model === model.model
    );
    if (exists) {
      onChange(
        selected.filter(
          (s) =>
            !(s.provider === model.provider && s.model === model.model)
        )
      );
    } else if (selected.length < effectiveMax) {
      onChange([...selected, model]);
    }
  };

  const isSelected = (m: ModelSelection) =>
    selected.some(
      (s) => s.provider === m.provider && s.model === m.model
    );

  return (
    <div className="space-y-6">
      {PROVIDER_LIST.map((providerMeta) => {
        const models = MODELS_BY_PROVIDER[providerMeta.id];
        if (!models?.length) return null;

        return (
          <div key={providerMeta.id}>
            <div className="mb-3 flex items-center gap-2">
              <ProviderIcon provider={providerMeta.id} size="sm" />
              <h3 className="text-sm font-semibold text-zinc-200">
                {providerMeta.name}
              </h3>
              <span className="text-xs text-zinc-600">
                {models.filter((m) =>
                  isSelected({ provider: m.provider, model: m.model })
                ).length > 0
                  ? "· selected"
                  : ""}
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {models.map((option) => {
                const checked = isSelected({
                  provider: option.provider,
                  model: option.model,
                });
                const atMax = selected.length >= effectiveMax && !checked;

                return (
                  <label
                    key={`${option.provider}-${option.model}`}
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-all",
                      checked
                        ? "border-violet-500/50 bg-violet-500/10"
                        : "border-zinc-800 bg-zinc-900/40 hover:border-zinc-700",
                      atMax && "cursor-not-allowed opacity-50"
                    )}
                  >
                    <Checkbox
                      checked={checked}
                      disabled={atMax}
                      onCheckedChange={() =>
                        toggle({
                          provider: option.provider,
                          model: option.model,
                        })
                      }
                    />
                    <div className="flex-1">
                      <p className="font-medium text-zinc-100">
                        {option.label}
                      </p>
                      {option.description && (
                        <p className="mt-1 text-xs text-zinc-600">
                          {option.description}
                        </p>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        );
      })}
      <p className="text-xs text-zinc-600">
        {selected.length}/{effectiveMax > PROVIDER_LIST.length * 3 ? "∞" : effectiveMax} models selected
        {planMax != null && planMax < 6 && (
          <span className="ml-2 text-violet-400">
            · Upgrade for more models
          </span>
        )}
      </p>
    </div>
  );
}
