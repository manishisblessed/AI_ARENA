import { ActivityIndicator, Text, View } from "react-native";
import { ProviderBadge } from "./ProviderBadge";
import { Badge } from "./ui/Badge";
import { Card, CardContent } from "./ui/Card";
import { PROVIDER_META, type AIProviderId } from "@/config/providers";
import { formatCost, formatMs } from "@/lib/format";
import type { ResponseState } from "@/hooks/useComparisonStream";

const STATUS_VARIANTS = {
  pending: { label: "Waiting", variant: "secondary" as const },
  streaming: { label: "Live", variant: "violet" as const },
  completed: { label: "Done", variant: "success" as const },
  failed: { label: "Error", variant: "error" as const },
};

export function ResponseCard({ response }: { response: ResponseState }) {
  const meta = PROVIDER_META[response.provider as AIProviderId];
  const statusCfg = STATUS_VARIANTS[response.status];

  return (
    <Card className="mb-3">
      <View className="flex-row items-start gap-3 border-b border-zinc-800/80 p-4">
        <ProviderBadge provider={response.provider} />
        <View className="flex-1">
          <Text className="text-sm font-semibold text-zinc-100">
            {response.model}
          </Text>
          <Text className="text-xs text-zinc-500">
            {meta?.name ?? response.provider}
          </Text>
        </View>
        <Badge variant={statusCfg.variant}>{statusCfg.label}</Badge>
      </View>

      <CardContent>
        {response.status === "failed" ? (
          <Text className="text-sm text-rose-300">
            {response.error ?? "Generation failed"}
          </Text>
        ) : (
          <View className="gap-2">
            {response.content ? (
              <Text className="text-sm leading-relaxed text-zinc-200">
                {response.content}
              </Text>
            ) : (
              <View className="flex-row items-center gap-2">
                <ActivityIndicator size="small" color="#a78bfa" />
                <Text className="text-sm text-zinc-500">Generating…</Text>
              </View>
            )}
            {response.metrics && (
              <View className="flex-row flex-wrap items-center gap-x-3 gap-y-1 pt-2">
                <Text className="text-[11px] text-zinc-500">
                  {formatMs(response.metrics.responseTimeMs)}
                </Text>
                <Text className="text-[11px] text-zinc-700">·</Text>
                <Text className="text-[11px] text-zinc-500">
                  {response.metrics.tokenUsage} tokens
                </Text>
                <Text className="text-[11px] text-zinc-700">·</Text>
                <Text className="text-[11px] text-zinc-500">
                  {formatCost(response.metrics.cost)}
                </Text>
              </View>
            )}
          </View>
        )}
      </CardContent>
    </Card>
  );
}
