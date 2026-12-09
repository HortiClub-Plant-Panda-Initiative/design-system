// Shared style helpers. Every number and colour comes from the design tokens, and a test fails on a raw one.
import { tokens, type ThemeName } from "@horticlub-plant-panda-initiative/tokens/native";
import type { BoxShadowValue, TextStyle, ViewStyle } from "react-native";

export const { size, radius, border, space, text, motion, themes, icon } = tokens;

export type SpaceKey = keyof typeof space;
export type TextKey = keyof typeof text;
export type Colors = (typeof themes)["light"]["colors"];
export type ColorKey = keyof Colors;
export type ShadowLevel = "none" | "sm" | "md" | "lg";
export type RadiusKey = keyof typeof radius;

type ShadowToken = { shadowColor: string; shadowOffset: { width: number; height: number }; shadowRadius: number };

export function boxShadow(s: ShadowToken): BoxShadowValue[] {
  return [{ offsetX: s.shadowOffset.width, offsetY: s.shadowOffset.height, blurRadius: s.shadowRadius, color: s.shadowColor }];
}

/** The hard sticker shadow for a level, or none. */
export function shadowOf(theme: ThemeName, level: ShadowLevel): BoxShadowValue[] {
  if (level === "none") return [];
  const s = themes[theme].shadow;
  return boxShadow(level === "sm" ? s.stickerSm : level === "md" ? s.sticker : s.stickerLg);
}

export interface StickerOptions {
  radius?: RadiusKey;
  shadow?: ShadowLevel;
  fill?: ColorKey;
  borderColor?: ColorKey;
}

/** The sticker look (decision 2C): a 2 pt dark border, rounded corners, a hard shadow. */
export function sticker(theme: ThemeName, { radius: r = "card", shadow = "md", fill = "surface", borderColor = "border" }: StickerOptions = {}): ViewStyle {
  const { colors } = themes[theme];
  return {
    borderWidth: border.sticker,
    borderColor: colors[borderColor],
    borderRadius: radius[r],
    backgroundColor: colors[fill],
    boxShadow: shadowOf(theme, shadow),
  };
}

/** A text style from the type scale in one colour. */
export function textStyle(key: TextKey, color: string): TextStyle {
  const t = text[key];
  return { color, fontFamily: t.fontFamily, fontSize: t.fontSize, lineHeight: t.lineHeight, letterSpacing: t.letterSpacing };
}

export type Tone = "default" | "muted" | "subtle" | "danger" | "success" | "inverse" | "action";

export function toneColor(theme: ThemeName, tone: Tone): string {
  const c = themes[theme].colors;
  return { default: c.fg, muted: c.fgMuted, subtle: c.fgSubtle, danger: c.danger, success: c.success, inverse: c.onAction, action: c.action }[tone];
}

export type StatusTone = "neutral" | "success" | "info" | "warning" | "danger";

/** Tint behind a status label or banner, and the strong colour for its icon. */
export function statusColors(theme: ThemeName, tone: StatusTone): { tint: string; strong: string } {
  const c = themes[theme].colors;
  return {
    neutral: { tint: c.surface2, strong: c.fgMuted },
    success: { tint: c.successTint, strong: c.success },
    info: { tint: c.infoTint, strong: c.info },
    warning: { tint: c.warningTint, strong: c.warning },
    danger: { tint: c.dangerTint, strong: c.danger },
  }[tone];
}

/** The 44 pt touch target rule: a control shorter than this gets hitSlop for the rest. */
export function hitSlopFor(height: number): { top: number; bottom: number; left: number; right: number } {
  const extra = Math.max(0, Math.ceil((size.control - height) / 2));
  return { top: extra, bottom: extra, left: extra, right: extra };
}
