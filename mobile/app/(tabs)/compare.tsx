import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Alert, Pressable, Text, TextInput, View } from "react-native";
import { Check, Sparkles } from "lucide-react-native";
import { ApiError } from "@/api/client";
import {
  createComparison,
  getSubscription,
  listWorkspaces,
  type ModelSelection,
} from "@/api/comparisons";
import { ProviderBadge } from "@/components/ProviderBadge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Screen } from "@/components/ui/Screen";
import {
  AVAILABLE_MODELS,
  DEFAULT_COMPARISON_MODELS,
  type ModelOption,
} from "@/config/models";
import { PROVIDER_META } from "@/config/providers";

export default function NewCompareScreen() {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");
  const [selected, setSelected] = useState<ModelSelection[]>(
    DEFAULT_COMPARISON_MODELS.map((m) => ({
      provider: m.provider,
      model: m.model,
    }))
  );

  const { data: workspaces } = useQuery({
    queryKey: ["workspaces"],
    queryFn: listWorkspaces,
  });
  const workspaceId = workspaces?.workspaces[0]?.id;

  const { data: sub } = useQuery({
    queryKey: ["subscription"],
    queryFn: getSubscription,
  });
  const planMax = sub?.subscription.limits.maxModelsPerComparison ?? 3;

  const create = useMutation({
    mutationFn: () =>
      createComparison(workspaceId!, prompt.trim(), selected),
    onSuccess: ({ comparison }) => {
      setPrompt("");
      router.push(`/compare/${comparison.id}`);
    },
    onError: (err) => {
      Alert.alert(
        "Could not start",
        err instanceof ApiError ? err.message : "Something went wrong"
      );
    },
  });

  const isSelected = (m: ModelOption) =>
    selected.some((s) => s.provider === m.provider && s.model === m.model);

  const toggle = (m: ModelOption) => {
    setSelected((prev) => {
      if (prev.some((s) => s.provider === m.provider && s.model === m.model)) {
        return prev.filter(
          (s) => !(s.provider === m.provider && s.model === m.model)
        );
      }
      if (prev.length >= planMax) {
        Alert.alert(
          "Plan limit",
          `Your plan allows up to ${planMax} models per comparison.`
        );
        return prev;
      }
      return [...prev, { provider: m.provider, model: m.model }];
    });
  };

  const groups = useMemo(() => {
    const map: Record<string, ModelOption[]> = {};
    for (const m of AVAILABLE_MODELS) {
      if (!map[m.provider]) map[m.provider] = [];
      map[m.provider].push(m);
    }
    return Object.entries(map);
  }, []);

  const canSubmit =
    !!workspaceId && prompt.trim().length > 0 && selected.length > 0;

  return (
    <Screen>
      <Text className="pt-2 text-xl font-bold text-zinc-100">
        New comparison
      </Text>
      <Text className="mt-1 text-sm text-zinc-500">
        One prompt. Multiple models. Stream side-by-side.
      </Text>

      <View className="mt-5 gap-2">
        <Text className="text-sm font-medium text-zinc-300">Your prompt</Text>
        <TextInput
          value={prompt}
          onChangeText={setPrompt}
          placeholder="Ask anything…"
          placeholderTextColor="#52525b"
          multiline
          textAlignVertical="top"
          className="min-h-[140px] rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-base text-zinc-100"
        />
      </View>

      <View className="mt-6 gap-2">
        <View className="flex-row items-end justify-between">
          <Text className="text-sm font-medium text-zinc-300">Models</Text>
          <Text className="text-xs text-zinc-500">
            {selected.length} / {planMax}
          </Text>
        </View>

        {groups.map(([providerId, models]) => {
          const meta =
            PROVIDER_META[providerId as keyof typeof PROVIDER_META];
          return (
            <View key={providerId} className="mt-2">
              <View className="mb-2 flex-row items-center gap-2">
                <ProviderBadge provider={providerId} size={20} />
                <Text className="text-sm font-semibold text-zinc-200">
                  {meta?.name ?? providerId}
                </Text>
              </View>
              <View className="gap-2">
                {models.map((m) => {
                  const checked = isSelected(m);
                  return (
                    <Pressable
                      key={`${m.provider}-${m.model}`}
                      onPress={() => toggle(m)}
                      className={`flex-row items-start gap-3 rounded-2xl border p-4 ${
                        checked
                          ? "border-violet-500/60 bg-violet-500/10"
                          : "border-zinc-800 bg-zinc-900/40"
                      }`}
                    >
                      <View
                        className={`mt-0.5 h-5 w-5 items-center justify-center rounded-md border ${
                          checked
                            ? "border-violet-500 bg-violet-500"
                            : "border-zinc-700"
                        }`}
                      >
                        {checked ? (
                          <Check size={12} color="#ffffff" />
                        ) : null}
                      </View>
                      <View className="flex-1">
                        <Text className="text-sm font-semibold text-zinc-100">
                          {m.label}
                        </Text>
                        {m.description ? (
                          <Text className="mt-0.5 text-xs text-zinc-500">
                            {m.description}
                          </Text>
                        ) : null}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          );
        })}
      </View>

      <View className="mt-6">
        {!workspaceId ? (
          <Card className="mb-3">
            <CardContent>
              <Text className="text-sm text-amber-300">
                Loading your workspace…
              </Text>
            </CardContent>
          </Card>
        ) : null}
        <Button
          size="lg"
          fullWidth
          loading={create.isPending}
          disabled={!canSubmit}
          onPress={() => create.mutate()}
          leftIcon={<Sparkles size={18} color="#ffffff" />}
        >
          Generate comparison
        </Button>
      </View>
    </Screen>
  );
}
