import type { LucideIcon } from "lucide-react-native";
import { icon as iconTokens, size as sizes, toneColor, type Tone } from "./core.js";
import { useNpTheme } from "./theme.js";

export type IconSize = "sm" | "md" | "lg";
const px = { sm: sizes.iconSm, md: sizes.icon, lg: sizes.iconLg } as const;

export interface IconProps {
  /** An icon from the approved list, for example ShoppingCart from lucide-react-native. */
  icon: LucideIcon;
  size?: IconSize | undefined;
  tone?: Tone | undefined;
  /** Name for screen readers. Leave empty when the text beside it says the same. */
  label?: string | undefined;
}

/** Icons are always 2 pt strokes (decision 4B) at three sizes. */
export function Icon({ icon: Glyph, size = "md", tone = "default", label }: IconProps) {
  const theme = useNpTheme();
  const a11y = label ? { role: "img" as const, "aria-label": label } : { "aria-hidden": true, importantForAccessibility: "no-hide-descendants" as const };
  return <Glyph size={px[size]} color={toneColor(theme.name, tone)} strokeWidth={iconTokens.stroke} {...a11y} />;
}
