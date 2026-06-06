import { forwardRef } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  type PressableProps,
  type View,
} from "react-native";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "destructive";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends Omit<PressableProps, "children"> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  children: React.ReactNode;
  leftIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const variantClasses: Record<Variant, { container: string; text: string }> = {
  primary: {
    container: "bg-violet-600 active:bg-violet-700",
    text: "text-white",
  },
  secondary: {
    container: "bg-zinc-800 active:bg-zinc-700",
    text: "text-zinc-100",
  },
  outline: {
    container: "border border-zinc-700 bg-transparent active:bg-zinc-900",
    text: "text-zinc-100",
  },
  ghost: {
    container: "bg-transparent active:bg-zinc-900",
    text: "text-zinc-200",
  },
  destructive: {
    container: "bg-rose-600 active:bg-rose-700",
    text: "text-white",
  },
};

const sizeClasses: Record<Size, { container: string; text: string }> = {
  sm: { container: "h-9 px-3", text: "text-sm" },
  md: { container: "h-11 px-4", text: "text-base" },
  lg: { container: "h-12 px-5", text: "text-base" },
};

export const Button = forwardRef<View, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "md",
    loading,
    disabled,
    children,
    leftIcon,
    fullWidth = false,
    style,
    ...rest
  },
  ref
) {
  const v = variantClasses[variant];
  const s = sizeClasses[size];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      ref={ref}
      disabled={isDisabled}
      className={`${v.container} ${s.container} ${
        fullWidth ? "w-full" : ""
      } flex-row items-center justify-center gap-2 rounded-xl ${
        isDisabled ? "opacity-50" : ""
      }`}
      style={style}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator size="small" color="#fafafa" />
      ) : (
        <>
          {leftIcon}
          <Text className={`${v.text} ${s.text} font-semibold`}>
            {children}
          </Text>
        </>
      )}
    </Pressable>
  );
});
