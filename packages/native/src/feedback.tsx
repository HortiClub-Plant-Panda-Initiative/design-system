import { CircleAlert, CircleCheck, CircleQuestionMark, Info, TriangleAlert, WifiOff, X, type LucideIcon } from "lucide-react-native";
import { useState, type ReactNode } from "react";
import { View } from "react-native";
import { SvgXml } from "react-native-svg";
import { IconButton } from "./controls.js";
import { size, space, statusColors, sticker, themes } from "./core.js";
import { Icon } from "./icon.js";
import { LOGO_DRAWINGS } from "./logo-data.js";
import { MASCOT_DRAWINGS } from "./mascot-data.js";
import { Text } from "./text.js";
import { useNpTheme } from "./theme.js";

export type MascotPose = "happy" | "empty-cart" | "error" | "loading" | "order-done" | "delivering";

export interface MascotProps {
  pose: MascotPose;
  /** Height in points. Default is three avatar-large steps. The width follows the drawing. */
  height?: number | undefined;
  /** Leave empty when the words beside the mascot say everything. */
  label?: string | undefined;
}

/** The panda in one of its six poses. The light or dark drawing is chosen by the theme. */
export function Mascot({ pose, height = size.avatarLg * 3, label }: MascotProps) {
  const theme = useNpTheme();
  const drawing = MASCOT_DRAWINGS[`${pose}-${theme.name}`];
  if (!drawing) return null;
  const width = (drawing.width / drawing.height) * height;
  return (
    <View {...(label ? { role: "img" as const, "aria-label": label } : { "aria-hidden": true, importantForAccessibility: "no-hide-descendants" as const })}>
      <SvgXml xml={drawing.xml} width={width} height={height} />
    </View>
  );
}

export interface LogoProps {
  /** "lockup" is the seal, the name and "by HortiClub". "emblem" is the seal alone. Default lockup. */
  variant?: "lockup" | "emblem" | undefined;
  /** Height in points. Default is two avatar-large steps for the lockup, one for the seal. The width follows the drawing. */
  height?: number | undefined;
  /** What screen readers announce. */
  label?: string | undefined;
}

/** The locked Nursery Panda logo (9 Dec 2026), the same drawing the websites show. Light or dark is chosen by the theme. */
export function Logo({ variant = "lockup", height, label = "Nursery Panda" }: LogoProps) {
  const theme = useNpTheme();
  const [room, setRoom] = useState<number | undefined>(undefined);
  const drawing = LOGO_DRAWINGS[`${variant === "emblem" ? "emblem-small" : "lockup-heritage"}-${theme.name}`];
  if (!drawing) return null;
  const ratio = drawing.width / drawing.height;
  const wanted = height ?? size.avatarLg * (variant === "emblem" ? 1 : 2);
  // A wide lockup is shrunk to the room the screen gives it, so a 360 px phone shows the whole name, never a cropped one.
  const h = room === undefined ? wanted : Math.min(wanted, room / ratio);
  const width = ratio * h;
  return (
    <View
      role="img"
      aria-label={label}
      style={{ alignSelf: "stretch", alignItems: "center" }}
      onLayout={(e) => setRoom(Math.floor(e.nativeEvent.layout.width))}
    >
      <SvgXml xml={drawing.xml} width={width} height={h} />
    </View>
  );
}

interface StateText {
  title: string;
  description?: string | undefined;
  /** A button that moves the person on, such as Browse plants. */
  action?: ReactNode;
}

export interface EmptyStateProps extends StateText {
  /** Which pose to show. The empty cart is the default. */
  pose?: MascotPose | undefined;
}

/** Nothing here yet (decision 36C): the mascot, one line on what is missing, and the next step. */
export function EmptyState({ title, description, action, pose = "empty-cart" }: EmptyStateProps) {
  return (
    <View style={{ alignItems: "center", gap: space["3"], paddingVertical: space["6"], paddingHorizontal: space["4"] }}>
      <Mascot pose={pose} />
      <Text variant="h3" role="heading" aria-level={2} style={{ textAlign: "center" }}>
        {title}
      </Text>
      {description ? (
        <Text tone="muted" style={{ textAlign: "center" }}>
          {description}
        </Text>
      ) : null}
      {action ? <View style={{ marginTop: space["2"], alignSelf: "stretch", flexDirection: "row", justifyContent: "center" }}>{action}</View> : null}
    </View>
  );
}

export type ErrorKind = "offline" | "failed" | "not-found";

const ERROR_PRESETS: Record<ErrorKind, { icon: LucideIcon; title: string; description: string }> = {
  offline: { icon: WifiOff, title: "You are offline", description: "Check your connection and try again." },
  failed: { icon: CircleAlert, title: "This did not load", description: "The problem is on our side. Try again in a moment." },
  "not-found": { icon: CircleQuestionMark, title: "We could not find that page", description: "It may have moved. Go back to the home page." },
};

export interface ErrorStateProps extends Partial<StateText> {
  /** A ready-made icon and wording. Anything you pass as title or description replaces the preset. */
  kind?: ErrorKind | undefined;
  icon?: LucideIcon | undefined;
}

/** Something went wrong (decision 36C): a small icon and plain words, never the mascot, so it never looks like the panda caused it. */
export function ErrorState({ kind = "failed", title, description, icon, action }: ErrorStateProps) {
  const preset = ERROR_PRESETS[kind];
  const theme = useNpTheme();
  return (
    <View role="alert" style={{ alignItems: "center", gap: space["3"], paddingVertical: space["6"], paddingHorizontal: space["4"] }}>
      <View style={{ width: size.avatarLg, height: size.avatarLg, alignItems: "center", justifyContent: "center", ...sticker(theme.name, { radius: "round", shadow: "sm", fill: "surface2" }) }}>
        <Icon icon={icon ?? preset.icon} size="lg" />
      </View>
      <Text variant="h3" role="heading" aria-level={2} style={{ textAlign: "center" }}>
        {title ?? preset.title}
      </Text>
      <Text tone="muted" style={{ textAlign: "center" }}>
        {description ?? preset.description}
      </Text>
      {action ? <View style={{ marginTop: space["2"], alignSelf: "stretch", flexDirection: "row", justifyContent: "center" }}>{action}</View> : null}
    </View>
  );
}

export type BannerTone = "info" | "success" | "warning" | "danger";
const BANNER_ICON: Record<BannerTone, LucideIcon> = { info: Info, success: CircleCheck, warning: TriangleAlert, danger: CircleAlert };

export interface BannerProps {
  tone?: BannerTone | undefined;
  /** The short headline, for example "Delivery is slower today". */
  title?: string | undefined;
  /** One or two lines that say what to do or what to expect. */
  children?: ReactNode;
  /** A button under the text. */
  action?: ReactNode;
  /** Adds a close key. Leave out for a banner that must stay. */
  onDismiss?: (() => void) | undefined;
  dismissLabel?: string | undefined;
}

/** A message that sits in the screen. Icon and words always carry the meaning. Danger interrupts screen readers; the rest wait their turn. */
/** Text split over several JSX pieces reaches Banner as an array of strings; it still needs one Text, or a phone shows it unstyled. */
const isPlainText = (children: ReactNode): boolean =>
  typeof children === "string" || (Array.isArray(children) && children.length > 0 && children.every((part) => typeof part === "string" || typeof part === "number"));

export function Banner({ tone = "info", title, children, action, onDismiss, dismissLabel = "Dismiss" }: BannerProps) {
  const theme = useNpTheme();
  const { tint } = statusColors(theme.name, tone);
  const c = themes[theme.name].colors;
  return (
    <View
      role={tone === "danger" ? "alert" : "status"}
      style={{ flexDirection: "row", alignItems: "flex-start", gap: space["3"], padding: space["4"], ...sticker(theme.name, { radius: "card", shadow: "none" }), backgroundColor: tint }}
    >
      <Icon icon={BANNER_ICON[tone]} />
      <View style={{ flex: 1, gap: space["1"] }}>
        {title ? <Text variant="label">{title}</Text> : null}
        {isPlainText(children) ? <Text variant="small">{Array.isArray(children) ? children.join("") : children}</Text> : children}
        {action ? <View style={{ marginTop: space["2"] }}>{action}</View> : null}
      </View>
      {onDismiss ? (
        <IconButton label={dismissLabel} variant="secondary" onPress={onDismiss} style={{ width: size.controlSmall, height: size.controlSmall, backgroundColor: c.surface }}>
          <Icon icon={X} size="sm" />
        </IconButton>
      ) : null}
    </View>
  );
}
