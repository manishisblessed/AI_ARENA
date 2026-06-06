import { Redirect } from "expo-router";
import { useAuth } from "@/stores/auth.store";

export default function Index() {
  const token = useAuth((s) => s.token);
  if (!token) {
    return <Redirect href="/(auth)/login" />;
  }
  return <Redirect href="/(tabs)" />;
}
