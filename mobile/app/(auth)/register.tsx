import { Link, useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Text,
  View,
} from "react-native";
import { Sparkles } from "lucide-react-native";
import { register } from "@/api/auth";
import { ApiError } from "@/api/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Screen } from "@/components/ui/Screen";
import { useAuth } from "@/stores/auth.store";

export default function RegisterScreen() {
  const router = useRouter();
  const setSession = useAuth((s) => s.setSession);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!name || !email || !password) {
      Alert.alert("Missing details", "Fill in all fields.");
      return;
    }
    if (password.length < 8) {
      Alert.alert("Password too short", "Use at least 8 characters.");
      return;
    }
    setLoading(true);
    try {
      const { token, user } = await register(name.trim(), email.trim(), password);
      await setSession(token, user);
      router.replace("/(tabs)");
    } catch (err) {
      Alert.alert(
        "Registration failed",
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
            <Sparkles size={28} color="#ffffff" />
          </View>
          <Text className="mt-4 text-2xl font-bold text-zinc-100">
            Create account
          </Text>
          <Text className="mt-1 text-center text-sm text-zinc-500">
            We'll set up a free workspace for you
          </Text>
        </View>

        <View className="gap-4">
          <Input
            label="Name"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            placeholder="Your name"
          />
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
            placeholder="At least 8 characters"
            hint="Use 8+ characters"
          />
          <Button onPress={onSubmit} loading={loading} fullWidth size="lg">
            Create account
          </Button>
        </View>

        <View className="mt-8 flex-row justify-center gap-1">
          <Text className="text-sm text-zinc-500">Already have one?</Text>
          <Link href="/(auth)/login" className="text-sm text-violet-400">
            Sign in
          </Link>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
