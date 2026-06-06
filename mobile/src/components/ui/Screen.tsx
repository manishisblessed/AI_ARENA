import { ScrollView, View, type ScrollViewProps } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface ScreenProps extends ScrollViewProps {
  children: React.ReactNode;
  scroll?: boolean;
  padded?: boolean;
}

export function Screen({
  children,
  scroll = true,
  padded = true,
  contentContainerStyle,
  ...rest
}: ScreenProps) {
  const padCls = padded ? "px-5 pt-3 pb-8" : "";

  if (!scroll) {
    return (
      <SafeAreaView className="flex-1 bg-zinc-950" edges={["top"]}>
        <View className={`flex-1 ${padCls}`}>{children}</View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-zinc-950" edges={["top"]}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={[{ flexGrow: 1 }, contentContainerStyle]}
        keyboardShouldPersistTaps="handled"
        {...rest}
      >
        <View className={padCls}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}
