import { forwardRef } from "react";
import { Text, TextInput, View, type TextInputProps } from "react-native";

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  containerClassName?: string;
}

export const Input = forwardRef<TextInput, InputProps>(function Input(
  { label, error, hint, containerClassName = "", style, ...rest },
  ref
) {
  return (
    <View className={`gap-1.5 ${containerClassName}`}>
      {label && (
        <Text className="text-sm font-medium text-zinc-300">{label}</Text>
      )}
      <TextInput
        ref={ref}
        placeholderTextColor="#52525b"
        className={`h-12 rounded-xl border px-4 text-base text-zinc-100 ${
          error ? "border-rose-500/60" : "border-zinc-800"
        } bg-zinc-900/60`}
        style={style}
        {...rest}
      />
      {error ? (
        <Text className="text-xs text-rose-400">{error}</Text>
      ) : hint ? (
        <Text className="text-xs text-zinc-500">{hint}</Text>
      ) : null}
    </View>
  );
});
