"use client";

import { AI_PROVIDER_IDS } from "@/lib/constants/providers";
import { AVAILABLE_MODELS } from "@/config/models";
import { PROVIDER_META } from "@/config/providers";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, X } from "lucide-react";
import type { AIProviderId } from "@/server/providers/types";

export interface HistoryFiltersState {
  search: string;
  provider: string;
  model: string;
  from: string;
  to: string;
}

interface HistoryFiltersProps {
  filters: HistoryFiltersState;
  onChange: (filters: HistoryFiltersState) => void;
  onApply: () => void;
  onClear: () => void;
}

export function HistoryFilters({
  filters,
  onChange,
  onApply,
  onClear,
}: HistoryFiltersProps) {
  const modelsForProvider = filters.provider
    ? AVAILABLE_MODELS.filter((m) => m.provider === filters.provider)
    : AVAILABLE_MODELS;

  return (
    <div className="space-y-4 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4 sm:p-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="search">Search prompts</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <Input
              id="search"
              placeholder="Search by prompt text…"
              className="pl-9"
              value={filters.search}
              onChange={(e) =>
                onChange({ ...filters, search: e.target.value })
              }
              onKeyDown={(e) => e.key === "Enter" && onApply()}
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="provider">Provider</Label>
          <Select
            id="provider"
            value={filters.provider}
            onChange={(e) =>
              onChange({
                ...filters,
                provider: e.target.value,
                model: "",
              })
            }
          >
            <option value="">All providers</option>
            {AI_PROVIDER_IDS.map((id) => (
              <option key={id} value={id}>
                {PROVIDER_META[id as AIProviderId].name}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="model">Model</Label>
          <Select
            id="model"
            value={filters.model}
            onChange={(e) => onChange({ ...filters, model: e.target.value })}
          >
            <option value="">All models</option>
            {modelsForProvider.map((m) => (
              <option key={m.model} value={m.model}>
                {m.label}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="from">From date</Label>
          <Input
            id="from"
            type="date"
            value={filters.from}
            onChange={(e) => onChange({ ...filters, from: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="to">To date</Label>
          <Input
            id="to"
            type="date"
            value={filters.to}
            onChange={(e) => onChange({ ...filters, to: e.target.value })}
          />
        </div>
      </div>
      <div className="flex gap-2">
        <Button size="sm" onClick={onApply}>
          Apply filters
        </Button>
        <Button size="sm" variant="ghost" onClick={onClear}>
          <X className="h-4 w-4" />
          Clear
        </Button>
      </div>
    </div>
  );
}
