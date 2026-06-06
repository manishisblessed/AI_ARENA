import { Link, useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Text,
  View,
} from "react-native";
import { Zap } from "lucide-react-native";
import { login } from "@/api/auth";
import { ApiError } from "@/api/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Screen } from "@/components/ui/Screen";
import { useAuth } from "@/stores/auth.store";

export default function LoginScreen() {
  const router = useRouter();
  const setSession = useAuth((s) => s.setSession);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!email || !password) {
      Alert.alert("Missing details", "Enter both email and password.");
      return;
    }
    setLoading(true);
    try {
      const { token, user } = await login(email.trim(), password);
      await setSession(token, user);
      router.replace("/(tabs)");
    } catch (err) {
      Alert.alert(
        "Sign-in failed",
        err instanceof ApiError ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1 justify-center"
      >
        <View className="items-center pb-8">
          <View className="h-14 w-14 items-center justify-center rounded-2xl bg-violet-600">
            <Zap size={28} color="#ffffff" />
          </View>
          <Text className="mt-4 text-2xl font-bold text-zinc-100">
            Welcome back
          </Text>
          <Text className="mt-1 text-sm text-zinc-500">
            Compare GPT, Claude, Gemini & Grok
          </Text>
        </View>

        <View className="gap-4">
          <Input
            label="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            placeholder="you@example.com"
          />
          <Input
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="••••••••"
          />
          <Button onPress={onSubmit} loading={loading} fullWidth size="lg">
            Sign in
          </Button>
        </View>

        <View className="mt-8 flex-row justify-center gap-1">
          <Text className="text-sm text-zinc-500">No account?</Text>
          <Link href="/(auth)/register" className="text-sm text-violet-400">
            Create one
          </Link>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
