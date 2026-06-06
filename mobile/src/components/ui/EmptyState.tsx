import { Text, View } from "react-native";
import type { LucideIcon } from "lucide-react-native";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <View className="items-center justify-center gap-3 rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/40 p-8">
      {Icon ? (
        <View className="h-12 w-12 items-center justify-center rounded-full bg-zinc-800/80">
          <Icon size={20} color="#a1a1aa" />
        </View>
      ) : null}
      <Text className="text-center text-base font-semibold text-zinc-100">
        {title}
      </Text>
      {description ? (
        <Text className="px-4 text-center text-sm text-zinc-500">
          {description}
        </Text>
      ) : null}
      {action}
    </View>
  );
}
