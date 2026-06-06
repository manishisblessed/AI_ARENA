import { Redirect, Stack } from "expo-router";
import { useAuth } from "@/stores/auth.store";

export default function AuthLayout() {
  const token = useAuth((s) => s.token);
  if (token) {
    return <Redirect href="/(tabs)" />;
  }
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: "#09090b" },
      }}
    />
  );
}
