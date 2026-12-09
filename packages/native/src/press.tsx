import { forwardRef, useRef, type ReactNode } from "react";
import { Animated, Easing, Platform, Pressable, type GestureResponderEvent, type PressableProps, type StyleProp, type View, type ViewStyle } from "react-native";
import { motion } from "./core.js";
import { useReducedMotion } from "./reduced-motion.js";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface PressableScaleProps extends Omit<PressableProps, "style" | "children"> {
  /** default shrinks to 96 %, small to 93 % (for icon keys and chips). none keeps the size. */
  scale?: "default" | "small" | "none" | undefined;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

/** A pressable that shrinks while pressed, because a touch screen has no hover. Reduced motion keeps it still. */
export const PressableScale = forwardRef<View, PressableScaleProps>(function PressableScale({ scale: kind = "default", style, children, onPressIn, onPressOut, ...rest }, ref) {
  const reduced = useReducedMotion();
  const value = useRef(new Animated.Value(1)).current;
  const native = Platform.OS !== "web";
  const target = kind === "none" ? 1 : reduced ? (kind === "small" ? motion.reduced.scale.pressSmall : motion.reduced.scale.press) : kind === "small" ? motion.scale.pressSmall : motion.scale.press;
  const run = (toValue: number, duration: number, easing: (t: number) => number) => Animated.timing(value, { toValue, duration, easing, useNativeDriver: native }).start();
  return (
    <AnimatedPressable
      ref={ref as never}
      {...rest}
      onPressIn={(e: GestureResponderEvent) => {
        run(target, motion.duration.press, Easing.out(Easing.quad));
        onPressIn?.(e);
      }}
      onPressOut={(e: GestureResponderEvent) => {
        run(1, motion.duration.lively, Easing.bezier(...motion.ease.spring));
        onPressOut?.(e);
      }}
      style={[style, { transform: [{ scale: value }] }]}
    >
      {children}
    </AnimatedPressable>
  );
});
