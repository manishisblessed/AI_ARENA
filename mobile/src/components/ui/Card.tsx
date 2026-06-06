import { View, type ViewProps } from "react-native";

export function Card({ className = "", ...rest }: ViewProps & { className?: string }) {
  return (
    <View
      className={`rounded-2xl border border-zinc-800 bg-zinc-900/60 ${className}`}
      {...rest}
    />
  );
}

export function CardContent({
  className = "",
  ...rest
}: ViewProps & { className?: string }) {
  return <View className={`p-4 ${className}`} {...rest} />;
}
