import { Text, View } from "react-native";
import { PROVIDER_META, type AIProviderId } from "@/config/providers";

const FALLBACK = {
  color: "#3f3f46",
  textColor: "#d4d4d8",
  shortLabel: "AI",
};

export function ProviderBadge({
  provider,
  size = 28,
}: {
  provider: string;
  size?: number;
}) {
  const meta =
    (PROVIDER_META[provider as AIProviderId] as
      | (typeof PROVIDER_META)[AIProviderId]
      | undefined) ?? FALLBACK;

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: meta.color,
      }}
      className="items-center justify-center"
    >
      <Text
        style={{
          color: meta.textColor,
          fontSize: size * 0.35,
          fontWeight: "700",
        }}
      >
        {meta.shortLabel.slice(0, 1)}
      </Text>
    </View>
  );
}
