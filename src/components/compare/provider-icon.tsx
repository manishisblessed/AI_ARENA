import { PROVIDER_META } from "@/config/providers";
import type { AIProviderId } from "@/server/providers/types";
import { cn } from "@/lib/utils";

interface ProviderIconProps {
  provider: AIProviderId | string;
  size?: "sm" | "md";
  className?: string;
}

export function ProviderIcon({
  provider,
  size = "md",
  className,
}: ProviderIconProps) {
  const meta = PROVIDER_META[provider as AIProviderId];
  const label = meta?.shortLabel ?? provider.slice(0, 2).toUpperCase();

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-lg font-bold",
        meta?.iconBg ?? "bg-zinc-800 text-zinc-300",
        size === "sm" ? "h-7 w-7 text-[10px]" : "h-9 w-9 text-xs",
        className
      )}
      title={meta?.name ?? provider}
    >
      {label}
    </div>
  );
}
