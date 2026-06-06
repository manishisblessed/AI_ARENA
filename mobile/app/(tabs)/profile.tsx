import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { LogOut, Server, Sparkles, User as UserIcon } from "lucide-react-native";
import { Alert, Linking, Text, View } from "react-native";
import { getSubscription } from "@/api/comparisons";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Screen } from "@/components/ui/Screen";
import { API_URL } from "@/config/env";
import { useAuth } from "@/stores/auth.store";

export default function ProfileScreen() {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const signOutLocal = useAuth((s) => s.signOut);

  const { data: sub } = useQuery({
    queryKey: ["subscription"],
    queryFn: getSubscription,
  });

  const onSignOut = () => {
    Alert.alert("Sign out", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign out",
        style: "destructive",
        onPress: async () => {
          await signOutLocal();
          router.replace("/(auth)/login");
        },
      },
    ]);
  };

  return (
    <Screen>
      <Text className="pt-2 text-xl font-bold text-zinc-100">Profile</Text>

      <Card className="mt-4">
        <CardContent>
          <View className="flex-row items-center gap-3">
            <View className="h-14 w-14 items-center justify-center rounded-full bg-violet-500/20">
              <UserIcon size={24} color="#a78bfa" />
            </View>
            <View className="flex-1">
              <Text className="text-base font-semibold text-zinc-100">
                {user?.name ?? "User"}
              </Text>
              <Text className="text-sm text-zinc-500">{user?.email}</Text>
            </View>
          </View>
        </CardContent>
      </Card>

      <Card className="mt-4">
        <CardContent>
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-xs uppercase tracking-wider text-zinc-500">
                Plan
              </Text>
              <Text className="mt-1 text-lg font-bold text-zinc-100">
                {sub?.subscription.planDetails?.name ??
                  sub?.subscription.plan ??
                  "Free"}
              </Text>
              <Text className="text-xs text-zinc-500">
                Up to {sub?.subscription.limits.maxModelsPerComparison ?? 3} models per
                comparison
              </Text>
            </View>
            <Badge variant="violet">
              <Sparkles size={10} color="#a78bfa" />{" "}
              {sub?.subscription.usage.promptsToday ?? 0}/
              {sub?.subscription.usage.promptsLimit ?? "∞"}
            </Badge>
          </View>
        </CardContent>
      </Card>

      <Card className="mt-4">
        <CardContent>
          <View className="flex-row items-center gap-3">
            <Server size={18} color="#a1a1aa" />
            <View className="flex-1">
              <Text className="text-sm font-medium text-zinc-200">
                Connected to
              </Text>
              <Text className="text-xs text-zinc-500" numberOfLines={1}>
                {API_URL}
              </Text>
            </View>
          </View>
        </CardContent>
      </Card>

      <View className="mt-6 gap-3">
        <Button
          variant="outline"
          fullWidth
          onPress={() => Linking.openURL(`${API_URL}/billing`)}
        >
          Manage billing
        </Button>
        <Button
          variant="destructive"
          fullWidth
          onPress={onSignOut}
          leftIcon={<LogOut size={16} color="#ffffff" />}
        >
          Sign out
        </Button>
      </View>
    </Screen>
  );
}
