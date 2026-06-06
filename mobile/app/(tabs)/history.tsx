import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { History as HistoryIcon } from "lucide-react-native";
import { ActivityIndicator, FlatList, Pressable, Text, View } from "react-native";
import { listHistory, listWorkspaces } from "@/api/comparisons";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";
import { formatRelative } from "@/lib/format";

export default function HistoryScreen() {
  const router = useRouter();

  const { data: workspaces } = useQuery({
    queryKey: ["workspaces"],
    queryFn: listWorkspaces,
  });
  const workspaceId = workspaces?.workspaces[0]?.id;

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ["history", workspaceId],
    enabled: !!workspaceId,
    queryFn: () => listHistory(workspaceId!, 1, 50),
  });

  return (
    <Screen scroll={false}>
      <Text className="pt-2 text-xl font-bold text-zinc-100">History</Text>
      <Text className="mt-1 text-sm text-zinc-500">
        All your past comparisons
      </Text>

      <View className="mt-4 flex-1">
        {isLoading ? (
          <ActivityIndicator color="#a78bfa" />
        ) : data?.comparisons.length === 0 ? (
          <EmptyState
            icon={HistoryIcon}
            title="No comparisons yet"
            description="Run your first side-by-side comparison to see it here."
          />
        ) : (
          <FlatList
            data={data?.comparisons ?? []}
            keyExtractor={(item) => item.id}
            onRefresh={refetch}
            refreshing={isRefetching}
            ItemSeparatorComponent={() => <View className="h-2" />}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => router.push(`/compare/${item.id}`)}
                className="active:opacity-80"
              >
                <Card>
                  <CardContent>
                    <Text className="text-sm text-zinc-200" numberOfLines={2}>
                      {item.prompt.content}
                    </Text>
                    <View className="mt-3 flex-row flex-wrap items-center gap-2">
                      <Badge variant="secondary">{item.status}</Badge>
                      <Text className="text-[11px] text-zinc-500">
                        {item.modelResponses.length} models
                      </Text>
                      <Text className="text-[11px] text-zinc-700">·</Text>
                      <Text className="text-[11px] text-zinc-500">
                        {formatRelative(item.createdAt)}
                      </Text>
                    </View>
                  </CardContent>
                </Card>
              </Pressable>
            )}
          />
        )}
      </View>
    </Screen>
  );
}
