import { CircleAlert, CircleCheck, Clock, Info, Leaf, TriangleAlert, X, type LucideIcon } from "lucide-react-native";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Animated, Easing, Image, Platform, View, type StyleProp, type ViewStyle } from "react-native";
import { border, hitSlopFor, motion, radius, size, space, sticker, statusColors, themes, type StatusTone } from "./core.js";
import { useHaptics } from "./haptics.js";
import { Icon } from "./icon.js";
import { PressableScale } from "./press.js";
import { useReducedMotion } from "./reduced-motion.js";
import { Text } from "./text.js";
import { useNpTheme } from "./theme.js";

/* ---------------------------------------------------------------- Badge (count) */

export interface BadgeProps {
  count: number;
  /** Shows "99+" above this number. */
  max?: number | undefined;
  /** What is counted, read out after the number, for example "items in cart". */
  label?: string | undefined;
  showZero?: boolean | undefined;
  /** The icon or button the badge sits on. Leave out for a badge on its own. */
  children?: ReactNode;
}

/** The count that sits on the cart or a tab (decision 19C). Zero is hidden unless asked for. */
export function Badge({ count, max = 99, label, showZero = false, children }: BadgeProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const shown = count > max ? `${max}+` : String(count);
  const visible = count > 0 || showZero;
  const bubble = visible ? (
    <View
      role="status"
      aria-label={label ? `${shown} ${label}` : shown}
      style={{
        minWidth: size.badge - space["2"],
        height: size.badge - space["2"],
        paddingHorizontal: space["1"],
        alignItems: "center",
        justifyContent: "center",
        borderWidth: border.sticker,
        borderColor: c.border,
        borderRadius: radius.round,
        backgroundColor: c.warm,
        ...(children ? { position: "absolute", top: -space["2"], right: -space["2"] } : null),
      }}
    >
      <Text variant="caption" style={{ color: c.onWarm }} aria-hidden>
        {shown}
      </Text>
    </View>
  ) : null;
  if (!children) return bubble;
  return (
    <View style={{ alignSelf: "flex-start" }}>
      {children}
      {bubble}
    </View>
  );
}

/* ---------------------------------------------------------------- Tag */

export interface TagProps {
  tone?: "neutral" | "accent" | "warm" | undefined;
  icon?: ReactNode;
  children: string;
  /** Makes the tag removable, for an applied filter. */
  onRemove?: (() => void) | undefined;
  removeLabel?: string | undefined;
}

/** A short fact such as "Low light" or "20% off". Add onRemove to make it a removable filter. */
export function Tag({ tone = "neutral", icon, children, onRemove, removeLabel }: TagProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const fill = tone === "accent" ? "accent" : tone === "warm" ? "warm" : "surface2";
  const ink = tone === "accent" ? c.onAccent : tone === "warm" ? c.onWarm : c.fg;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: space["1"], minHeight: size.badge, paddingHorizontal: space["2"], ...sticker(theme.name, { radius: "chip", shadow: "none", fill }) }}>
      {icon}
      <Text variant="caption" style={{ color: ink }}>
        {children}
      </Text>
      {onRemove ? (
        <PressableScale scale="small" role="button" aria-label={removeLabel ?? `Remove ${children}`} onPress={onRemove} hitSlop={hitSlopFor(size.iconSm)}>
          <Icon icon={X} size="sm" />
        </PressableScale>
      ) : null}
    </View>
  );
}

/* ---------------------------------------------------------------- StatusLabel */

const toneIcon: Record<StatusTone, LucideIcon> = { neutral: Clock, info: Info, success: CircleCheck, warning: TriangleAlert, danger: CircleAlert };

export interface StatusLabelProps {
  tone?: StatusTone | undefined;
  /** Replaces the icon that goes with the tone. Pass false for no icon. */
  icon?: LucideIcon | false | undefined;
  /** Always the name of the state, so colour never works alone. */
  children: string;
}

/** A sticker chip that names a state, with an icon, a tint and the state in words (decision 32B). */
export function StatusLabel({ tone = "neutral", icon, children }: StatusLabelProps) {
  const theme = useNpTheme();
  const { tint } = statusColors(theme.name, tone);
  const glyph = icon === false ? null : (icon ?? toneIcon[tone]);
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        gap: space["1"],
        minHeight: size.badge,
        paddingHorizontal: space["2"],
        ...sticker(theme.name, { radius: "chip", shadow: "sm", fill: "surface" }),
        backgroundColor: tint,
      }}
    >
      {glyph ? <Icon icon={glyph} size="sm" tone="default" /> : null}
      <Text variant="labelSm" style={{ color: themes[theme.name].colors.fg }}>
        {children}
      </Text>
    </View>
  );
}

/* ---------------------------------------------------------------- Avatar */

const avatarPx = { sm: size.avatarSm, md: size.avatar, lg: size.avatarLg } as const;

export interface AvatarProps {
  /** Person or business name. Used for the accessible name and for the initials when there is no photo. */
  name: string;
  src?: string | undefined;
  size?: "sm" | "md" | "lg" | undefined;
}

export const initialsOf = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "")).toUpperCase();
};

/** A round photo, with initials while it loads or when there is none. */
export function Avatar({ name, src, size: s = "md" }: AvatarProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const [failed, setFailed] = useState(false);
  const px = avatarPx[s];
  return (
    <View
      role="img"
      aria-label={name}
      style={{ width: px, height: px, alignItems: "center", justifyContent: "center", overflow: "hidden", ...sticker(theme.name, { radius: "round", shadow: "none", fill: "accent" }) }}
    >
      <Text variant={s === "lg" ? "label" : "labelSm"} style={{ color: c.onAccent }} aria-hidden>
        {initialsOf(name)}
      </Text>
      {src && !failed ? <Image source={{ uri: src }} accessibilityIgnoresInvertColors onError={() => setFailed(true)} style={{ position: "absolute", width: "100%", height: "100%" }} /> : null}
    </View>
  );
}

/* ---------------------------------------------------------------- Rating */

const leaf = { sm: size.iconSm, md: size.icon } as const;
const LEAVES = 5;

function Leaves({ fillFraction, px }: { fillFraction: number; px: number }) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  return (
    <View style={{ flexDirection: "row" }} aria-hidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: LEAVES }, (_, i) => {
        const part = Math.min(1, Math.max(0, fillFraction - i));
        return (
          <View key={i} style={{ width: px, height: px }}>
            <Leaf size={px} color={c.fgSubtle} strokeWidth={border.sticker} />
            {part > 0 ? (
              <View style={{ position: "absolute", left: 0, top: 0, width: px * part, height: px, overflow: "hidden" }}>
                <Leaf size={px} color={c.action} fill={c.action} strokeWidth={border.sticker} />
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

export interface RatingProps {
  /** 0 to 5, with decimals. */
  value: number;
  /** How many reviews, shown in brackets after the number. */
  count?: number | undefined;
  size?: "sm" | "md" | undefined;
}

/** Five leaves filled to the rating. The number is always written, and screen readers hear the whole sentence. */
export function Rating({ value, count, size: s = "md" }: RatingProps) {
  const v = Math.min(LEAVES, Math.max(0, value));
  const spoken = `Rated ${v.toFixed(1)} out of 5${count !== undefined ? `, ${count} ${count === 1 ? "review" : "reviews"}` : ""}`;
  return (
    <View role="img" aria-label={spoken} accessible accessibilityLabel={spoken} style={{ flexDirection: "row", alignItems: "center", gap: space["2"] }}>
      <Leaves fillFraction={v} px={leaf[s]} />
      <Text variant={s === "sm" ? "caption" : "small"} aria-hidden>
        {v.toFixed(1)}
        {count !== undefined ? ` (${count})` : ""}
      </Text>
    </View>
  );
}

export interface RatingInputProps {
  value: number;
  onValueChange: (value: number) => void;
  /** Accessible name, for example "Your rating". */
  label: string;
  disabled?: boolean | undefined;
}

/** Choose 1 to 5 leaves. Each leaf is a 44 pt key, and the chosen number is said aloud. */
export function RatingInput({ value, onValueChange, label, disabled }: RatingInputProps) {
  const theme = useNpTheme();
  const haptics = useHaptics();
  const c = themes[theme.name].colors;
  return (
    <View role="radiogroup" aria-label={label} style={{ flexDirection: "row" }}>
      {Array.from({ length: LEAVES }, (_, i) => {
        const n = i + 1;
        const on = n <= value;
        return (
          <PressableScale
            key={n}
            scale="small"
            role="radio"
            aria-label={`${n} ${n === 1 ? "leaf" : "leaves"}`}
            aria-checked={n === value}
            aria-disabled={!!disabled}
            disabled={disabled}
            onPress={() => {
              haptics.tap();
              onValueChange(n);
            }}
            style={{ width: size.control, height: size.control, alignItems: "center", justifyContent: "center", opacity: disabled ? 0.5 : 1 }}
          >
            <Leaf size={size.iconLg} color={on ? c.action : c.fgSubtle} fill={on ? c.action : "none"} strokeWidth={border.sticker} />
          </PressableScale>
        );
      })}
    </View>
  );
}

/* ---------------------------------------------------------------- Divider */

export function Divider({ strong = false, style }: { strong?: boolean; style?: StyleProp<ViewStyle> }) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  return <View role="separator" style={[{ alignSelf: "stretch", height: border.divider, backgroundColor: strong ? c.lineStrong : c.line }, style]} />;
}

/* ---------------------------------------------------------------- Skeleton, Spinner, Progress */

function usePulse(): Animated.Value {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (reduced) {
      v.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 0.5, duration: motion.duration.reveal * 2, easing: Easing.inOut(Easing.quad), useNativeDriver: Platform.OS !== "web" }),
        Animated.timing(v, { toValue: 1, duration: motion.duration.reveal * 2, easing: Easing.inOut(Easing.quad), useNativeDriver: Platform.OS !== "web" }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [reduced, v]);
  return v;
}

export interface SkeletonProps {
  shape?: "text" | "block" | "circle" | undefined;
  /** For text: how many lines. The last one is shorter. */
  lines?: number | undefined;
  /** For circle: matches the avatar sizes. */
  size?: "sm" | "md" | "lg" | undefined;
  /** For block: the height. Default is two rows tall. */
  height?: number | undefined;
  style?: StyleProp<ViewStyle>;
}

/** Holds the shape of content that is coming. It pulses, or stays still when reduced motion is on. */
export function Skeleton({ shape = "text", lines = 3, size: s = "md", height = size.row * 2, style }: SkeletonProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const opacity = usePulse();
  const fill = { backgroundColor: c.line };
  if (shape === "circle") return <Animated.View aria-hidden style={[{ width: avatarPx[s], height: avatarPx[s], borderRadius: radius.round, opacity }, fill, style as never]} />;
  if (shape === "block") return <Animated.View aria-hidden style={[{ alignSelf: "stretch", height, borderRadius: radius.card, opacity }, fill, style as never]} />;
  return (
    <Animated.View aria-hidden style={[{ gap: space["2"], alignSelf: "stretch", opacity }, style as never]}>
      {Array.from({ length: lines }, (_, i) => (
        <View key={i} style={{ height: space["3"], borderRadius: radius.chip, width: i === lines - 1 && lines > 1 ? "60%" : "100%", ...fill }} />
      ))}
    </Animated.View>
  );
}

export interface SkeletonScreenProps {
  /** list: rows with a picture. cards: big photo cards. detail: a photo, a summary and lines. form: a title and fields. */
  variant?: "list" | "cards" | "detail" | "form" | undefined;
  /** How many rows or cards to draw. Default 6 for a list, 3 for cards. */
  count?: number | undefined;
  /** Read out by screen readers. */
  label?: string | undefined;
}

/** A whole screen in grey, filling the width of the screen it sits in (the screen already pads), for the first load of a list or a detail page. */
export function SkeletonScreen({ variant = "list", count, label = "Loading" }: SkeletonScreenProps) {
  const rows = count ?? (variant === "cards" ? 3 : 6);
  return (
    <View role="status" aria-label={label} aria-busy style={{ flex: 1, alignSelf: "stretch", gap: space["4"] }}>
      {variant === "list"
        ? Array.from({ length: rows }, (_, i) => (
            <View key={i} style={{ flexDirection: "row", alignItems: "center", gap: space["3"] }}>
              <Skeleton shape="circle" size="lg" />
              <View style={{ flex: 1 }}>
                <Skeleton shape="text" lines={2} />
              </View>
            </View>
          ))
        : null}
      {variant === "cards"
        ? Array.from({ length: rows }, (_, i) => (
            <View key={i} style={{ gap: space["3"] }}>
              <Skeleton shape="block" height={size.row * 3} />
              <Skeleton shape="text" lines={2} />
            </View>
          ))
        : null}
      {variant === "detail" ? (
        <>
          <Skeleton shape="block" height={size.row * 4} />
          <Skeleton shape="text" lines={2} />
          <Skeleton shape="block" />
          <Skeleton shape="text" lines={4} />
        </>
      ) : null}
      {variant === "form" ? (
        <>
          <Skeleton shape="text" lines={1} />
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} shape="block" height={size.row} />
          ))}
        </>
      ) : null}
    </View>
  );
}

const spin = { sm: size.iconSm, md: size.iconLg, lg: size.avatarLg } as const;

export interface SpinnerProps {
  size?: "sm" | "md" | "lg" | undefined;
  /** Read out by screen readers. */
  label?: string | undefined;
}

/** For work with no known length. It turns, or fades in and out when reduced motion is on. */
export function Spinner({ size: s = "md", label = "Loading" }: SpinnerProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const reduced = useReducedMotion();
  const turn = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const native = Platform.OS !== "web";
    const anim = reduced
      ? Animated.loop(Animated.sequence([Animated.timing(turn, { toValue: 0.5, duration: motion.duration.reveal * 2, useNativeDriver: native }), Animated.timing(turn, { toValue: 0, duration: motion.duration.reveal * 2, useNativeDriver: native })]))
      : Animated.loop(Animated.timing(turn, { toValue: 1, duration: motion.duration.reveal * 3, easing: Easing.linear, useNativeDriver: native }));
    anim.start();
    return () => anim.stop();
  }, [reduced, turn]);
  const px = spin[s];
  return (
    <View role="progressbar" aria-label={label} style={{ width: px, height: px }}>
      <Animated.View
        style={{
          width: px,
          height: px,
          borderRadius: radius.round,
          borderWidth: border.sticker,
          borderColor: c.line,
          borderTopColor: c.action,
          ...(reduced ? { opacity: turn.interpolate({ inputRange: [0, 0.5], outputRange: [1, 0.4] }) as never } : { transform: [{ rotate: turn.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] }) }] }),
        }}
      />
    </View>
  );
}

export interface ProgressProps {
  /** 0 to max. Leave out or pass null when the length is not known. */
  value?: number | null | undefined;
  max?: number | undefined;
  /** What is progressing, for example "Upload photo". */
  label: string;
  /** Show the percentage after the bar. */
  showValue?: boolean | undefined;
}

export function Progress({ value, max = 100, label, showValue = false }: ProgressProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const known = typeof value === "number";
  const pct = known ? Math.min(100, Math.max(0, Math.round((value / max) * 100))) : 0;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: space["3"] }}>
      <View
        role="progressbar"
        aria-label={label}
        {...(known ? { "aria-valuenow": pct, "aria-valuemin": 0, "aria-valuemax": 100 } : {})}
        style={{ flex: 1, height: size.progress, overflow: "hidden", ...sticker(theme.name, { radius: "round", shadow: "none", fill: "surface2" }) }}
      >
        <View style={{ height: "100%", width: known ? `${pct}%` : "40%", backgroundColor: c.action }} />
      </View>
      {showValue && known ? <Text variant="small">{`${pct}%`}</Text> : null}
    </View>
  );
}

