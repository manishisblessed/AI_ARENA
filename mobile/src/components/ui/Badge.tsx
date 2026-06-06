import { Text, View } from "react-native";

type Variant = "default" | "secondary" | "success" | "warning" | "error" | "violet";

const variants: Record<Variant, { bg: string; text: string; border: string }> = {
  default: {
    bg: "bg-zinc-800",
    text: "text-zinc-200",
    border: "border-zinc-700",
  },
  secondary: {
    bg: "bg-zinc-900",
    text: "text-zinc-300",
    border: "border-zinc-800",
  },
  success: {
    bg: "bg-emerald-500/15",
    text: "text-emerald-300",
    border: "border-emerald-500/30",
  },
  warning: {
    bg: "bg-amber-500/15",
    text: "text-amber-300",
    border: "border-amber-500/30",
  },
  error: {
    bg: "bg-rose-500/15",
    text: "text-rose-300",
    border: "border-rose-500/30",
  },
  violet: {
    bg: "bg-violet-500/15",
    text: "text-violet-300",
    border: "border-violet-500/30",
  },
};

export function Badge({
  children,
  variant = "default",
}: {
  children: React.ReactNode;
  variant?: Variant;
}) {
  const v = variants[variant];
  return (
    <View
      className={`${v.bg} ${v.border} self-start rounded-full border px-2.5 py-0.5`}
    >
      <Text className={`${v.text} text-[11px] font-medium`}>{children}</Text>
    </View>
  );
}
