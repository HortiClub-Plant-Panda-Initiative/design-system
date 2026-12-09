import type { ReactNode } from "react";
import { Text as RNText, type StyleProp, type TextProps as RNTextProps, type TextStyle } from "react-native";
import { textStyle, toneColor, type TextKey, type Tone } from "./core.js";
import { useNpTheme } from "./theme.js";

export interface TextProps extends Omit<RNTextProps, "style"> {
  /** A step on the type scale. Default body. */
  variant?: TextKey | undefined;
  tone?: Tone | undefined;
  style?: StyleProp<TextStyle>;
  children?: ReactNode;
}

/** Text in the type scale and the theme's text colours. Use it instead of the bare React Native Text. */
export function Text({ variant = "body", tone = "default", style, ...rest }: TextProps) {
  const theme = useNpTheme();
  return <RNText {...rest} style={[textStyle(variant, toneColor(theme.name, tone)), style]} />;
}

export interface HeadingProps extends Omit<TextProps, "variant"> {
  /** 1 to 3. The look follows the level; the level is also what screen readers announce. */
  level?: 1 | 2 | 3 | undefined;
}

export function Heading({ level = 2, ...rest }: HeadingProps) {
  return <Text {...rest} variant={level === 1 ? "h1" : level === 2 ? "h2" : "h3"} role="heading" aria-level={level} />;
}
