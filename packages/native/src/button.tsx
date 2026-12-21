import { useRef, useState, type ReactNode } from "react";
import { ActivityIndicator, Animated, Easing, Pressable, Text, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import { buttonStyles, pressMotion, type ButtonSize, type ButtonVariant } from "./button-styles.js";
import { useReducedMotion } from "./reduced-motion.js";
import { useNpTheme } from "./theme.js";

export interface ButtonProps extends Omit<PressableProps, "style" | "children"> {
  /** primary: the main action. secondary: any other action. warm: a single highlight per screen. */
  variant?: ButtonVariant | undefined;
  /** default is 44 pt tall. large is 56 pt with 18 pt text (the rider app, decision 43C). */
  size?: ButtonSize | undefined;
  /** Fill the width of the parent. */
  block?: boolean | undefined;
  /** Shows a spinner before the label and ignores presses. Use it while a save or a request runs. */
  loading?: boolean | undefined;
  style?: StyleProp<ViewStyle>;
  /** Text, or your own nodes such as an icon beside a Text. */
  children: ReactNode;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Sticker button (decisions 2C, 15C, 17B). Pressing shrinks it, as touch screens have no hover. */
export function Button({
  variant = "primary",
  size = "default",
  block = false,
  loading = false,
  disabled,
  style,
  children,
  onPressIn,
  onPressOut,
  onFocus,
  onBlur,
  ...rest
}: ButtonProps) {
  const theme = useNpTheme();
  const reduced = useReducedMotion();
  const [focused, setFocused] = useState(false);
  const scale = useRef(new Animated.Value(1)).current;
  const m = pressMotion(reduced);
  const s = buttonStyles({ variant, size, block, theme: theme.name, disabled: !!disabled, focused });
  const inert = !!disabled || loading;

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled, busy: loading }}
      disabled={inert}
      aria-busy={loading || undefined}
      {...rest}
      onPressIn={(e) => {
        Animated.timing(scale, { toValue: m.scale, duration: m.pressMs, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        Animated.timing(scale, { toValue: 1, duration: m.releaseMs, easing: Easing.bezier(...m.spring), useNativeDriver: true }).start();
        onPressOut?.(e);
      }}
      onFocus={(e) => {
        setFocused(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        onBlur?.(e);
      }}
      style={[s.container, { transform: [...(s.container.transform as object[] | undefined ?? []), { scale }] } as ViewStyle, style]}
    >
      {loading ? <ActivityIndicator size="small" color={(s.label as { color?: string }).color} accessibilityElementsHidden importantForAccessibility="no" /> : null}
      {typeof children === "string" || typeof children === "number" ? <Text style={s.label}>{children}</Text> : children}
    </AnimatedPressable>
  );
}
