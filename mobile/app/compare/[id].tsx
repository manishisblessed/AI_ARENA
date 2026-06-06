import { useQuery } from "@tanstack/react-query";
import { Stack, useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { Trophy } from "lucide-react-native";
import { getComparison } from "@/api/comparisons";
import { ProviderBadge } from "@/components/ProviderBadge";
import { ResponseCard } from "@/components/ResponseCard";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent } from "@/components/ui/Card";
import { Screen } from "@/components/ui/Screen";
import {
  useComparisonStream,
  type ResponseState,
} from "@/hooks/useComparisonStream";

export default function ComparisonDetail() {
  const params = useLocalSearchParams<{ id: string }>();
  const id = typeof params.id === "string" ? params.id : "";

  const { data, isLoading } = useQuery({
    queryKey: ["comparison", id],
    enabled: !!id,
    queryFn: () => getComparison(id),
    refetchInterval: (q) => {
      const s = (q.state.data as { comparison?: { status: string } } | undefined)
        ?.comparison?.status;
      return s === "PENDING" || s === "RUNNING" ? 4000 : false;
    },
  });

  const comparison = data?.comparison;

  const initialResponses = useMemo(
    () =>
      (comparison?.modelResponses ?? []).map((r) => ({
        id: r.id,
        provider: r.provider,
        model: r.model,
      })),
    [comparison]
  );

  const enabled = Boolean(
    comparison &&
      (comparison.status === "PENDING" || comparison.status === "RUNNING")
  );

  const { responses: streamed } = useComparisonStream(id, initialResponses, {
    enabled,
  });

  const merged: ResponseState[] = useMemo(() => {
    const baseline = (comparison?.modelResponses ?? []).map((r) => ({
      responseId: r.id,
      provider: r.provider,
      model: r.model,
      content: r.response ?? "",
      status: ((): ResponseState["status"] => {
        if (r.status === "completed") return "completed";
        if (r.status === "failed") return "failed";
        if (r.status === "streaming") return "streaming";
        return "pending";
      })(),
      error: r.error ?? null,
      metrics:
        r.responseTime != null
          ? {
              responseTimeMs: r.responseTime,
              tokenUsage: r.tokenUsage ?? 0,
              cost: Number(r.cost ?? 0),
            }
          : undefined,
    })) as ResponseState[];

    if (!enabled) return baseline;

    const map = new Map<string, ResponseState>();
    baseline.forEach((b) => map.set(b.responseId, b));
    streamed.forEach((s) => {
      const existing = map.get(s.responseId);
      // Live stream takes priority while the comparison is in flight.
      map.set(s.responseId, { ...(existing ?? s), ...s });
    });
    return Array.from(map.values());
  }, [comparison, streamed, enabled]);

  const judgement = comparison?.aiJudgement;
  const manual = comparison?.manualSelection;

  return (
    <>
      <Stack.Screen
        options={{
          title: "Comparison",
          headerStyle: { backgroundColor: "#09090b" },
          headerTitleStyle: { color: "#fafafa" },
          headerTintColor: "#fafafa",
          headerShadowVisible: false,
        }}
      />
      <Screen>
        {isLoading || !comparison ? (
          <View className="flex-1 items-center justify-center py-20">
            <ActivityIndicator color="#a78bfa" />
          </View>
        ) : (
          <>
            <Card className="mb-4">
              <CardContent>
                <View className="flex-row items-center justify-between">
                  <Text className="text-xs uppercase tracking-wider text-zinc-500">
                    Prompt
                  </Text>
                  <Badge variant="secondary">{comparison.status}</Badge>
                </View>
                <Text className="mt-2 text-sm text-zinc-200">
                  {comparison.prompt.content}
                </Text>
              </CardContent>
            </Card>

            {judgement ? (
              <Card className="mb-4">
                <CardContent>
                  <View className="flex-row items-center gap-2">
                    <Trophy size={16} color="#fbbf24" />
                    <Text className="text-xs font-semibold uppercase tracking-wider text-violet-300">
                      AI Judge winner
                    </Text>
                  </View>
                  <View className="mt-2 flex-row items-center gap-2">
                    <ProviderBadge provider={judgement.winnerProvider} size={22} />
                    <Text className="font-semibold text-zinc-100">
                      {judgement.winnerModel}
                    </Text>
                    <Badge variant="success">
                      {Number(judgement.score).toFixed(1)}/10
                    </Badge>
                  </View>
                  <Text className="mt-2 text-xs leading-relaxed text-zinc-400">
                    {judgement.reasoning}
                  </Text>
                </CardContent>
              </Card>
            ) : null}

            {manual ? (
              <Card className="mb-4">
                <CardContent>
                  <View className="flex-row items-center gap-2">
                    <Trophy size={14} color="#fbbf24" />
                    <Text className="text-xs font-semibold text-amber-300">
                      Your pick: {manual.model}
                    </Text>
                  </View>
                </CardContent>
              </Card>
            ) : null}

            <Text className="mb-2 text-base font-semibold text-zinc-100">
              Responses
            </Text>
            {merged.map((response) => (
              <ResponseCard key={response.responseId} response={response} />
            ))}
          </>
        )}
      </Screen>
    </>
  );
}
