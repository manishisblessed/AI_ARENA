import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { ArrowRight, History, Sparkles, Zap } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { getSubscription, listHistory, listWorkspaces } from "@/api/comparisons";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Screen } from "@/components/ui/Screen";
import { useAuth } from "@/stores/auth.store";

export default function Dashboard() {
  const router = useRouter();
  const user = useAuth((s) => s.user);

  const { data: workspaces } = useQuery({
    queryKey: ["workspaces"],
    queryFn: listWorkspaces,
  });
  const workspaceId = workspaces?.workspaces[0]?.id;

  const { data: sub } = useQuery({
    queryKey: ["subscription"],
    queryFn: getSubscription,
  });

  const { data: recent } = useQuery({
    queryKey: ["history", workspaceId, "recent"],
    enabled: !!workspaceId,
    queryFn: () => listHistory(workspaceId!, 1, 5),
  });

  const promptsToday = sub?.subscription.usage.promptsToday ?? 0;
  const promptsLimit = sub?.subscription.usage.promptsLimit;

  return (
    <Screen>
      <View className="flex-row items-center gap-3 pb-4 pt-2">
        <View className="h-10 w-10 items-center justify-center rounded-xl bg-violet-600">
          <Zap color="#ffffff" size={20} />
        </View>
        <View className="flex-1">
          <Text className="text-xs text-zinc-500">Welcome back</Text>
          <Text className="text-lg font-bold text-zinc-100" numberOfLines={1}>
            {user?.name ?? user?.email ?? "AI Arena"}
          </Text>
        </View>
        <Badge variant="violet">
          {sub?.subscription.planDetails?.name ?? sub?.subscription.plan ?? "Free"}
        </Badge>
      </View>

      <Card className="mb-4">
        <CardContent>
          <Text className="text-xs uppercase tracking-wider text-zinc-500">
            Daily usage
          </Text>
          <Text className="mt-1 text-2xl font-bold text-zinc-100">
            {promptsLimit != null
              ? `${promptsToday} / ${promptsLimit}`
              : `${promptsToday}`}
          </Text>
          <Text className="text-xs text-zinc-500">
            prompts today
            {promptsLimit != null && promptsToday >= promptsLimit
              ? " · limit reached"
              : ""}
          </Text>
        </CardContent>
      </Card>

      <Button
        size="lg"
        fullWidth
        onPress={() => router.push("/(tabs)/compare")}
        leftIcon={<Sparkles size={18} color="#ffffff" />}
      >
        New comparison
      </Button>

      <View className="mt-8 mb-3 flex-row items-center justify-between">
        <Text className="text-base font-semibold text-zinc-100">Recent</Text>
        <Pressable onPress={() => router.push("/(tabs)/history")}>
          <Text className="text-sm text-violet-400">See all</Text>
        </Pressable>
      </View>

      {recent?.comparisons.length === 0 ? (
        <Card>
          <CardContent>
            <View className="items-center gap-3 py-4">
              <History color="#a1a1aa" size={28} />
              <Text className="text-center text-sm text-zinc-400">
                Your comparisons will appear here. Run your first prompt to get
                started.
              </Text>
            </View>
          </CardContent>
        </Card>
      ) : null}

      {recent?.comparisons.map((item) => (
        <Pressable
          key={item.id}
          onPress={() => router.push(`/compare/${item.id}`)}
          className="active:opacity-80"
        >
          <Card className="mb-2">
            <CardContent>
              <Text className="text-sm text-zinc-200" numberOfLines={2}>
                {item.prompt.content}
              </Text>
              <View className="mt-3 flex-row items-center justify-between">
                <Badge variant="secondary">{item.status}</Badge>
                <View className="flex-row items-center gap-1">
                  <Text className="text-[11px] text-zinc-500">
                    {item.modelResponses.length} models
                  </Text>
                  <ArrowRight size={12} color="#71717a" />
                </View>
              </View>
            </CardContent>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}
