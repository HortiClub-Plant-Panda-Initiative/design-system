// Pure style data for the Button, built only from the design tokens. No React Native code runs here,
// so the same numbers can be tested in Node and compared with the web stylesheet.
import { tokens, type ThemeName } from "@horticlub-plant-panda-initiative/tokens/native";
import type { BoxShadowValue, TextStyle, ViewStyle } from "react-native";

export type ButtonVariant = "primary" | "secondary" | "warm";
export type ButtonSize = "default" | "large";

export interface ButtonStyleInput {
  variant: ButtonVariant;
  size: ButtonSize;
  block: boolean;
  theme: ThemeName;
  disabled: boolean;
  focused: boolean;
}

export interface ButtonStyles {
  container: ViewStyle;
  label: TextStyle;
}

const { size, radius, border, space, text, motion, themes } = tokens;

function boxShadow(s: { shadowColor: string; shadowOffset: { width: number; height: number }; shadowRadius: number }): BoxShadowValue[] {
  return [{ offsetX: s.shadowOffset.width, offsetY: s.shadowOffset.height, blurRadius: s.shadowRadius, color: s.shadowColor }];
}

export function buttonStyles({ variant, size: buttonSize, block, theme, disabled, focused }: ButtonStyleInput): ButtonStyles {
  const { colors, shadow } = themes[theme];
  const fill = {
    primary: { bg: colors.action, fg: colors.onAction },
    secondary: { bg: colors.surface, fg: colors.fg },
    warm: { bg: colors.warm, fg: colors.onWarm },
  }[variant];
  const large = buttonSize === "large";
  const type = large ? text.riderLabel : text.label;

  const container: ViewStyle = {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: block ? "stretch" : "flex-start",
    gap: space["2"],
    minHeight: large ? size.controlLarge : size.control,
    paddingHorizontal: space["5"],
    borderWidth: border.sticker,
    borderColor: colors.border,
    borderRadius: radius.control,
    backgroundColor: fill.bg,
    boxShadow: boxShadow(focused ? shadow.focusButton : shadow.stickerSm),
  };
  if (focused) {
    const nudge = -motion.distance.nudge;
    container.transform = [{ translateX: nudge }, { translateY: nudge }];
  }
  if (disabled) {
    container.opacity = 0.5;
    container.boxShadow = [];
  }

  const label: TextStyle = {
    color: fill.fg,
    fontFamily: type.fontFamily,
    fontSize: type.fontSize,
    lineHeight: type.lineHeight,
    letterSpacing: type.letterSpacing,
  };
  return { container, label };
}

/** Press animation numbers (decisions 3B, 15C), with the reduced-motion values applied when asked. */
export function pressMotion(reduced: boolean) {
  return {
    scale: reduced ? motion.reduced.scale.press : motion.scale.press,
    pressMs: motion.duration.press,
    releaseMs: motion.duration.lively,
    spring: motion.ease.spring,
  };
}
