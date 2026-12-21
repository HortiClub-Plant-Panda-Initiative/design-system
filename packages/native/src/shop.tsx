import { formatPrice } from "@nurserypanda/tokens/format";
import { ArrowLeft, Check, ChevronDown, ChevronRight, MapPin, Percent, Plus, Search, type LucideIcon } from "lucide-react-native";
import { useState, type ReactNode } from "react";
import { Image, ScrollView, View, type StyleProp, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "./button.js";
import { IconButton, QuantityStepper, SearchBar } from "./controls.js";
import { border, radius, size, space, sticker, themes } from "./core.js";
import { discountPercent } from "@nurserypanda/tokens/commerce";
import { Rating, Tag } from "./display.js";
import { useHaptics } from "./haptics.js";
import { Icon } from "./icon.js";
import { Sheet } from "./overlay.js";
import { PressableScale } from "./press.js";
import { Text } from "./text.js";
import { useNpTheme } from "./theme.js";

/* ---------------------------------------------------------------- ShopHeader */

export interface ShopHeaderProps {
  /** The delivery address line, for example "Gulberg III". */
  locationTitle: string;
  /** The line under it, for example "Lahore". */
  locationSubtitle?: string | undefined;
  onLocationPress?: (() => void) | undefined;
  searchPlaceholder: string;
  /** Without the three props below the field is a key that opens the search screen. */
  onSearchPress?: (() => void) | undefined;
  /** With these the field is a real input: typing happens on the same screen. */
  searchValue?: string | undefined;
  onSearchChange?: ((value: string) => void) | undefined;
  onSearchFocus?: (() => void) | undefined;
  /** Icon keys on the right of the address, for example Favourites. */
  actions?: ReactNode;
  /** Shown under the search field inside the band, for example filter chips. */
  children?: ReactNode;
}

/** The top of the home screen: where we deliver, a search field and any filters. It sits on the page surface so it reads the same in light and dark. */
export function ShopHeader({ locationTitle, locationSubtitle, onLocationPress, searchPlaceholder, onSearchPress, searchValue, onSearchChange, onSearchFocus, actions, children }: ShopHeaderProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const insets = useSafeAreaInsets();
  return (
    <View style={{ backgroundColor: c.surface, paddingTop: insets.top + space["2"], paddingHorizontal: space["4"], paddingBottom: space["3"], gap: space["3"], borderBottomWidth: border.hairline, borderBottomColor: c.line }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space["3"] }}>
        <PressableScale scale="none" role="button" aria-label={`Delivering to ${locationTitle}${locationSubtitle ? `, ${locationSubtitle}` : ""}. Change`} disabled={!onLocationPress} onPress={onLocationPress} style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: space["2"], minHeight: size.control }}>
          <MapPin size={size.iconLg} color={c.action} strokeWidth={border.sticker} aria-hidden />
          <View style={{ flex: 1 }}>
            <Text variant="label" numberOfLines={1}>
              {locationTitle}
            </Text>
            {locationSubtitle ? (
              <Text variant="small" tone="muted" numberOfLines={1}>
                {locationSubtitle}
              </Text>
            ) : null}
          </View>
        </PressableScale>
        {actions}
      </View>
      {onSearchChange ? (
        <SearchBar value={searchValue ?? ""} onValueChange={onSearchChange} placeholder={searchPlaceholder} accessibilityLabel={searchPlaceholder} {...(onSearchFocus ? { onFocus: onSearchFocus } : {})} />
      ) : (
        <PressableScale scale="none" role="button" aria-label={searchPlaceholder} onPress={onSearchPress} style={{ flexDirection: "row", alignItems: "center", gap: space["3"], minHeight: size.controlLarge, paddingHorizontal: space["4"], backgroundColor: c.surface2, borderRadius: radius.control, borderWidth: border.sticker, borderColor: c.border }}>
          <Search size={size.icon} color={c.fgMuted} strokeWidth={border.sticker} aria-hidden />
          <Text tone="muted" numberOfLines={1} style={{ flex: 1 }}>
            {searchPlaceholder}
          </Text>
        </PressableScale>
      )}
      {children}
    </View>
  );
}

/* ---------------------------------------------------------------- CategoryTile */

export interface CategoryTileProps {
  label: string;
  /** A glyph from the approved icon list. Used when there is no photo. */
  icon?: LucideIcon | undefined;
  image?: string | undefined;
  selected?: boolean | undefined;
  onPress?: (() => void) | undefined;
}

/** A round picture or icon with a word under it. Put a row of them in a horizontal ScrollView. */
export function CategoryTile({ label, icon, image, selected = false, onPress }: CategoryTileProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  return (
    <PressableScale scale="small" role="button" aria-label={label} aria-pressed={selected} onPress={onPress} style={{ width: size.avatarLg + space["6"], alignItems: "center", gap: space["2"] }}>
      <View style={{ width: size.avatarLg + space["2"], height: size.avatarLg + space["2"], alignItems: "center", justifyContent: "center", overflow: "hidden", ...sticker(theme.name, { radius: "round", shadow: selected ? "sm" : "none", fill: selected ? "accent" : "surface2" }) }}>
        {image ? <Image source={{ uri: image }} accessibilityIgnoresInvertColors resizeMode="cover" style={{ width: "100%", height: "100%" }} /> : icon ? <Icon icon={icon} size="lg" /> : null}
      </View>
      <Text variant={selected ? "label" : "small"} numberOfLines={1} style={{ textAlign: "center" }}>
        {label}
      </Text>
    </PressableScale>
  );
}

/* ---------------------------------------------------------------- PromoCard */

export interface PromoCardProps {
  title: string;
  subtitle?: string | undefined;
  /** A small line at the bottom, for example "Terms apply". */
  note?: string | undefined;
  image?: string | undefined;
  /** forest is the brand colour, lime and cream follow the rest of the palette. */
  tone?: "forest" | "lime" | "cream" | undefined;
  onPress?: (() => void) | undefined;
  style?: StyleProp<ViewStyle>;
}

/** A banner card for an offer or a message, wide enough to scroll sideways in a row. */
export function PromoCard({ title, subtitle, note, image, tone = "forest", onPress, style }: PromoCardProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const fill = tone === "forest" ? "action" : tone === "lime" ? "accent" : "surface2";
  const ink = tone === "forest" ? c.onAction : c.fg;
  return (
    <PressableScale scale="default" role={onPress ? "button" : "none"} aria-label={[title, subtitle].filter(Boolean).join(". ")} disabled={!onPress} onPress={onPress} style={[{ width: size.avatarLg * 5, minHeight: size.avatarLg * 2, flexDirection: "row", overflow: "hidden", ...sticker(theme.name, { radius: "card", shadow: "md", fill }) }, style]}>
      <View style={{ flex: 1, padding: space["4"], gap: space["1"], justifyContent: "space-between" }}>
        <View style={{ gap: space["1"] }}>
          <Text variant="h3" style={{ color: ink }}>
            {title}
          </Text>
          {subtitle ? <Text variant="small" style={{ color: ink }}>{subtitle}</Text> : null}
        </View>
        {note ? <Text variant="caption" style={{ color: ink }}>{note}</Text> : null}
      </View>
      {image ? <Image source={{ uri: image }} accessibilityIgnoresInvertColors resizeMode="cover" style={{ width: size.avatarLg * 2 }} /> : null}
    </PressableScale>
  );
}

/* ---------------------------------------------------------------- NurseryHero */

export interface NurseryHeroProps {
  name: string;
  cover?: string | undefined;
  logo?: string | undefined;
  rating?: number | undefined;
  reviewCount?: number | undefined;
  /** Neighbourhood, never a full address. */
  area?: string | undefined;
  onBack: () => void;
  backLabel?: string | undefined;
  /** Icon keys on the photo, for example Info, Favourite and Share. */
  actions?: ReactNode;
}

/** The top of a nursery page: a cover photo with back and action keys, the logo seal overlapping it, the name and the rating. */
export function NurseryHero({ name, cover, logo, rating, reviewCount, area, onBack, backLabel = "Go back", actions }: NurseryHeroProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const insets = useSafeAreaInsets();
  return (
    <View>
      <View style={{ aspectRatio: 16 / 10, backgroundColor: c.surface2 }}>
        {cover ? <Image source={{ uri: cover }} accessibilityIgnoresInvertColors resizeMode="cover" style={{ width: "100%", height: "100%" }} /> : null}
        <View style={{ position: "absolute", top: insets.top + space["2"], left: space["4"], right: space["4"], flexDirection: "row", justifyContent: "space-between" }}>
          <IconButton label={backLabel} onPress={onBack}>
            <Icon icon={ArrowLeft} />
          </IconButton>
          <View style={{ flexDirection: "row", gap: space["2"] }}>{actions}</View>
        </View>
      </View>
      <View style={{ marginTop: -space["8"], backgroundColor: c.bg, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, paddingHorizontal: space["4"], paddingBottom: space["2"], alignItems: "center", gap: space["2"] }}>
        <View style={{ marginTop: -space["8"], width: size.avatarLg + space["6"], height: size.avatarLg + space["6"], alignItems: "center", justifyContent: "center", overflow: "hidden", ...sticker(theme.name, { radius: "card", shadow: "sm" }) }}>
          {logo ? <Image source={{ uri: logo }} accessibilityIgnoresInvertColors resizeMode="cover" style={{ width: "100%", height: "100%" }} /> : <Text variant="h2">{name.slice(0, 1)}</Text>}
        </View>
        <Text variant="h2" role="heading" aria-level={1} style={{ textAlign: "center" }}>
          {name}
        </Text>
        {area ? <Text variant="small" tone="muted">{area}</Text> : null}
        {rating !== undefined ? <Rating value={rating} {...(reviewCount !== undefined ? { count: reviewCount } : {})} /> : null}
      </View>
    </View>
  );
}

/* ---------------------------------------------------------------- SegmentedControl */

export interface SegmentedOption {
  value: string;
  label: string;
  icon?: LucideIcon | undefined;
  disabled?: boolean | undefined;
}

export interface SegmentedControlProps {
  options: SegmentedOption[];
  value: string;
  onValueChange: (value: string) => void;
  /** Names the control for screen readers, for example "Delivery or pick-up". */
  label: string;
}

/** Two or three choices side by side, the chosen one filled dark green. Used for Delivery and Pick-up. */
export function SegmentedControl({ options, value, onValueChange, label }: SegmentedControlProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const haptics = useHaptics();
  return (
    <View role="radiogroup" aria-label={label} style={{ flexDirection: "row", padding: space["1"], gap: space["1"], ...sticker(theme.name, { radius: "control", shadow: "none", fill: "surface2" }) }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <PressableScale key={o.value} scale="none" role="radio" aria-checked={on} aria-disabled={o.disabled} disabled={o.disabled} onPress={() => { if (!on) haptics.tap(); onValueChange(o.value); }} style={{ flex: 1, minHeight: size.control - space["2"], flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space["2"], borderRadius: radius.chip, backgroundColor: on ? c.action : "transparent", opacity: o.disabled ? 0.5 : 1 }}>
            {o.icon ? <o.icon size={size.iconSm} color={on ? c.onAction : c.fg} strokeWidth={border.sticker} aria-hidden /> : null}
            <Text variant="label" style={{ color: on ? c.onAction : c.fg }}>
              {o.label}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

/* ---------------------------------------------------------------- InfoPanel */

export interface InfoPanelProps {
  title: string;
  detail?: string | undefined;
  icon?: LucideIcon | undefined;
  actionLabel?: string | undefined;
  onAction?: (() => void) | undefined;
  style?: StyleProp<ViewStyle>;
}

/** A panel with a line and a smaller line. With an action the whole panel is one tap target and looks like a card. Without one it is flat, so nobody taps it expecting something to happen. */
export function InfoPanel({ title, detail, icon, actionLabel, onAction, style }: InfoPanelProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const tappable = Boolean(actionLabel && onAction);
  const body = (
    <>
      {icon ? <Icon icon={icon} /> : null}
      <View style={{ flex: 1, gap: space["1"] }}>
        <Text variant="label">{title}</Text>
        {detail ? <Text variant="small" tone="muted">{detail}</Text> : null}
      </View>
      {tappable ? (
        <Text variant="label" style={{ textDecorationLine: "underline" }}>
          {actionLabel}
        </Text>
      ) : null}
    </>
  );
  const layout = { flexDirection: "row", alignItems: "center", gap: space["3"], padding: space["4"] } as const;
  if (!tappable) {
    return <View style={[{ ...layout, backgroundColor: c.surface2, borderRadius: radius.card }, style]}>{body}</View>;
  }
  return (
    <PressableScale scale="small" role="button" aria-label={`${title}. ${actionLabel}`} onPress={onAction} style={[{ ...layout, ...sticker(theme.name, { radius: "card", shadow: "sm" }) }, style]}>
      {body}
    </PressableScale>
  );
}

/* ---------------------------------------------------------------- OfferTile */

export interface OfferTileProps {
  title: string;
  condition?: string | undefined;
  onPress?: (() => void) | undefined;
}

/** A small card for one offer on a nursery page. Scrolls sideways in a row. */
export function OfferTile({ title, condition, onPress }: OfferTileProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  return (
    <PressableScale scale="default" role={onPress ? "button" : "none"} aria-label={[title, condition].filter(Boolean).join(". ")} disabled={!onPress} onPress={onPress} style={{ width: size.avatarLg * 4, gap: space["1"], padding: space["3"], ...sticker(theme.name, { radius: "card", shadow: "sm", fill: "tint" }) }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space["2"] }}>
        <Percent size={size.icon} color={c.fg} strokeWidth={border.sticker} aria-hidden />
        <Text variant="label" numberOfLines={1} style={{ flex: 1 }}>
          {title}
        </Text>
      </View>
      {condition ? <Text variant="small" tone="muted" numberOfLines={2}>{condition}</Text> : null}
    </PressableScale>
  );
}

/* ---------------------------------------------------------------- PlantTile */

export interface PlantTileProps {
  name: string;
  image?: string | undefined;
  imageAlt?: string | undefined;
  /** The price to show. For a plant with several sizes this is the lowest. */
  price: number;
  originalPrice?: number | undefined;
  /** Shows "from" before the price. */
  from?: boolean | undefined;
  /** A short fact such as "3 sizes". */
  note?: string | undefined;
  outOfStock?: boolean | undefined;
  /** How many of this plant are in the cart. Above 0 the plus key turns into a stepper. */
  quantity?: number | undefined;
  onPress: () => void;
  /** Adds one. When the plant has sizes, open the plant screen here instead. */
  onAdd: () => void;
  onQuantityChange?: ((quantity: number) => void) | undefined;
  labels?: { add?: string; outOfStock?: string; from?: string } | undefined;
  style?: StyleProp<ViewStyle>;
}

/** One plant in a two-column grid: photo, name, price, and a plus key on the photo. The whole tile opens the plant. */
export function PlantTile({ name, image, imageAlt, price, originalPrice, from = false, note, outOfStock = false, quantity = 0, onPress, onAdd, onQuantityChange, labels, style }: PlantTileProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const text = { add: `Add ${name}`, outOfStock: "Out of stock", from: "from", ...labels };
  const off = discountPercent(originalPrice, price);
  const spoken = `${name}, ${from ? text.from + " " : ""}${formatPrice(price)}${outOfStock ? ", " + text.outOfStock : ""}`;
  return (
    <View style={[{ flex: 1, gap: space["2"] }, style]}>
      <View>
        <PressableScale scale="default" role="link" aria-label={spoken} onPress={onPress}>
          <View style={{ aspectRatio: 1, overflow: "hidden", ...sticker(theme.name, { radius: "card", shadow: "sm", fill: "surface2" }) }}>
            {image ? <Image source={{ uri: image }} accessibilityLabel={imageAlt ?? name} accessibilityIgnoresInvertColors resizeMode="cover" style={{ width: "100%", height: "100%", opacity: outOfStock ? 0.5 : 1 }} /> : null}
          </View>
        </PressableScale>
        {off > 0 ? (
          <View style={{ position: "absolute", top: space["2"], left: space["2"] }}>
            <Tag tone="warm">{`${off}% off`}</Tag>
          </View>
        ) : null}
        {outOfStock ? null : (
          <View style={{ position: "absolute", right: space["2"], bottom: space["2"] }}>
            {quantity > 0 && onQuantityChange ? (
              <QuantityStepper value={quantity} onValueChange={onQuantityChange} min={0} label={name} />
            ) : (
              <IconButton label={text.add} variant="primary" onPress={onAdd}>
                <Icon icon={Plus} tone="inverse" />
              </IconButton>
            )}
          </View>
        )}
      </View>
      <PressableScale scale="none" role="link" aria-label={spoken} onPress={onPress} style={{ gap: space["1"] }}>
        <Text variant="label" numberOfLines={2}>
          {name}
        </Text>
        <View style={{ flexDirection: "row", alignItems: "baseline", flexWrap: "wrap", gap: space["2"] }}>
          <Text style={{ color: off > 0 ? c.warmStrong : c.fg }}>{`${from ? text.from + " " : ""}${formatPrice(price)}`}</Text>
          {originalPrice !== undefined && originalPrice > price ? (
            <Text variant="small" tone="subtle" style={{ textDecorationLine: "line-through" }}>
              {formatPrice(originalPrice)}
            </Text>
          ) : null}
        </View>
        {note ? <Text variant="small" tone="muted">{note}</Text> : null}
        {outOfStock ? <Text variant="small" tone="muted">{text.outOfStock}</Text> : null}
      </PressableScale>
    </View>
  );
}

/* ---------------------------------------------------------------- OptionGroup */

export interface OptionGroupProps {
  title: string;
  /** For example "Select one" or "Pick up to 2". */
  hint?: string | undefined;
  /** "required" and "optional" are written on a chip; "done" says Completed. */
  status?: "required" | "optional" | "done" | undefined;
  statusLabels?: { required?: string; optional?: string; done?: string } | undefined;
  children: ReactNode;
}

/** A titled set of choices on a plant screen, such as Size or Add a pot. Holds OptionRow children. */
export function OptionGroup({ title, hint, status, statusLabels, children }: OptionGroupProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const words = { required: "Required", optional: "Optional", done: "Completed", ...statusLabels };
  return (
    <View role="group" aria-label={title} style={{ gap: space["2"] }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space["3"] }}>
        <View style={{ flex: 1, gap: space["1"] }}>
          <Text variant="h3" role="heading" aria-level={2}>
            {title}
          </Text>
          {hint ? <Text variant="small" tone="muted">{hint}</Text> : null}
        </View>
        {status ? (
          <View style={{ paddingHorizontal: space["3"], paddingVertical: space["1"], borderRadius: radius.round, backgroundColor: status === "required" ? c.action : c.surface2 }}>
            <Text variant="labelSm" style={{ color: status === "required" ? c.onAction : c.fgMuted }}>
              {words[status]}
            </Text>
          </View>
        ) : null}
      </View>
      <View style={{ borderTopWidth: border.divider, borderTopColor: c.line }}>{children}</View>
    </View>
  );
}

export interface OptionRowProps {
  label: string;
  /** What it costs on top, for example "Free" or "+ PKR 85". Already formatted. */
  trailing?: string | undefined;
  /** A line under the label, for example "2 left". */
  detail?: string | undefined;
  selected: boolean;
  onPress: () => void;
  /** radio picks one in the group, checkbox picks any number. */
  kind?: "radio" | "checkbox" | undefined;
  disabled?: boolean | undefined;
}

/** One choice: the label on the left, the price and a round or square mark on the right. The whole row is the tap target. */
export function OptionRow({ label, trailing, detail, selected, onPress, kind = "radio", disabled = false }: OptionRowProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const haptics = useHaptics();
  return (
    <PressableScale scale="none" role={kind} aria-checked={selected} aria-disabled={disabled} aria-label={[label, trailing, detail].filter(Boolean).join(", ")} disabled={disabled} onPress={() => { haptics.tap(); onPress(); }} style={{ flexDirection: "row", alignItems: "center", gap: space["3"], minHeight: size.row + space["2"], opacity: disabled ? 0.5 : 1, borderBottomWidth: border.hairline, borderBottomColor: c.line }}>
      <View style={{ flex: 1 }}>
        <Text variant="label">{label}</Text>
        {detail ? <Text variant="small" tone="muted">{detail}</Text> : null}
      </View>
      {trailing ? <Text tone="muted">{trailing}</Text> : null}
      <View style={{ width: size.check, height: size.check, alignItems: "center", justifyContent: "center", borderWidth: border.sticker, borderColor: c.border, borderRadius: kind === "radio" ? radius.round : radius.chip, backgroundColor: selected && kind === "checkbox" ? c.action : c.surface }}>
        {selected ? kind === "radio" ? <View style={{ width: size.iconSm, height: size.iconSm, borderRadius: radius.round, backgroundColor: c.action }} /> : <Icon icon={Check} size="sm" tone="inverse" /> : null}
      </View>
    </PressableScale>
  );
}


/* ---------------------------------------------------------------- CheckoutBar */

export interface CheckoutBarProps {
  /** The total in PKR. */
  total: number;
  /** For example "incl. fees". */
  totalNote?: string | undefined;
  actionLabel: string;
  onAction: () => void;
  actionDisabled?: boolean | undefined;
  loading?: boolean | undefined;
  /** Shows a "See summary" link that scrolls to, or opens, the price breakdown. */
  onSummary?: (() => void) | undefined;
  summaryLabel?: string | undefined;
  /** A line above the total, for example why the button is off. */
  notice?: string | undefined;
}

/** The raised bar at the bottom of the cart and checkout: the total, See summary, and one big button. */
export function CheckoutBar({ total, totalNote, actionLabel, onAction, actionDisabled, loading, onSummary, summaryLabel = "See summary", notice }: CheckoutBarProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingHorizontal: space["4"], paddingTop: space["3"], paddingBottom: insets.bottom + space["3"], gap: space["3"], backgroundColor: c.surface, borderTopWidth: border.sticker, borderTopColor: c.border, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet }}>
      {notice ? <Text variant="small" tone="muted">{notice}</Text> : null}
      <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: space["3"] }}>
        <View style={{ gap: space["1"] }}>
          <View style={{ flexDirection: "row", alignItems: "baseline", gap: space["2"] }}>
            <Text variant="label">Total</Text>
            {totalNote ? <Text variant="small" tone="muted">{totalNote}</Text> : null}
          </View>
          {onSummary ? (
            <PressableScale scale="small" role="button" onPress={onSummary} hitSlop={space["2"]}>
              <Text variant="small" style={{ textDecorationLine: "underline" }}>
                {summaryLabel}
              </Text>
            </PressableScale>
          ) : null}
        </View>
        <Text variant="h3">{formatPrice(total)}</Text>
      </View>
      <Button block disabled={actionDisabled || loading} onPress={onAction}>
        {actionLabel}
      </Button>
    </View>
  );
}

/* ---------------------------------------------------------------- SummaryRow */

export interface SummaryRowProps {
  label: string;
  /** Already formatted, for example PKR 195. */
  value: string;
  /** A bigger, bolder line, such as the subtotal or the total. */
  strong?: boolean | undefined;
  /** The value is a saving. It is written, not only coloured. */
  saving?: boolean | undefined;
}

/** One line of a price breakdown: what it is on the left, the amount on the right. */
export function SummaryRow({ label, value, strong = false, saving = false }: SummaryRowProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space["3"] }}>
      <Text variant={strong ? "h3" : "body"} style={{ flex: 1 }}>
        {label}
      </Text>
      <Text variant={strong ? "h3" : "body"} style={saving ? { color: c.success } : undefined}>
        {value}
      </Text>
    </View>
  );
}

/* ---------------------------------------------------------------- ListRow and ActionTile */

export interface ListRowProps {
  label: string;
  icon?: LucideIcon | undefined;
  /** Text on the right before the arrow, for example "Light". */
  value?: string | undefined;
  onPress: () => void;
  /** A row that signs out or deletes reads in the danger colour. */
  tone?: "default" | "danger" | undefined;
}

/** A menu row: icon, label, arrow. The whole row is the tap target. */
export function ListRow({ label, icon, value, onPress, tone = "default" }: ListRowProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const ink = tone === "danger" ? c.danger : c.fg;
  return (
    <PressableScale scale="none" role="link" aria-label={value ? `${label}, ${value}` : label} onPress={onPress} style={{ flexDirection: "row", alignItems: "center", gap: space["4"], minHeight: size.row + space["2"], borderBottomWidth: border.hairline, borderBottomColor: c.line }}>
      {icon ? <Icon icon={icon} tone={tone === "danger" ? "danger" : "default"} /> : null}
      <Text style={{ flex: 1, color: ink }}>{label}</Text>
      {value ? <Text tone="muted">{value}</Text> : null}
      <ChevronRight size={size.icon} color={c.fgMuted} strokeWidth={border.sticker} aria-hidden />
    </PressableScale>
  );
}

export interface ActionTileProps {
  label: string;
  icon: LucideIcon;
  onPress: () => void;
  count?: number | undefined;
}

/** A square shortcut with an icon over a word, such as Orders, Favourites or Addresses. Three fit in a row. */
export function ActionTile({ label, icon, onPress, count }: ActionTileProps) {
  const theme = useNpTheme();
  return (
    <PressableScale scale="default" role="link" aria-label={count ? `${label}, ${count}` : label} onPress={onPress} style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: space["2"], minHeight: size.avatarLg * 2, padding: space["3"], ...sticker(theme.name, { radius: "card", shadow: "sm" }) }}>
      <Icon icon={icon} size="lg" />
      <Text variant="label">{label}</Text>
    </PressableScale>
  );
}

/* ---------------------------------------------------------------- HorizontalList */

export interface HorizontalListProps {
  children: ReactNode;
  /** Names the list for screen readers. */
  label: string;
  /** The gap between items. Default 3. */
  gap?: keyof typeof space | undefined;
  /** Side padding so the first item lines up with the page. Default 4. */
  inset?: keyof typeof space | undefined;
}

/** A row that scrolls sideways with its scrollbar hidden. It bleeds to the screen edges, so pass the screen's side padding as inset. */
export function HorizontalList({ children, label, gap = "3", inset = "4" }: HorizontalListProps) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} role="list" aria-label={label} style={{ marginHorizontal: -space[inset] }} contentContainerStyle={{ gap: space[gap], paddingHorizontal: space[inset] }}>
      {children}
    </ScrollView>
  );
}

/* ---------------------------------------------------------------- SelectField */

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectFieldProps {
  /** Names the field and the sheet that opens. */
  label: string;
  value: string;
  options: SelectOption[];
  onValueChange: (value: string) => void;
  placeholder?: string | undefined;
  closeLabel?: string | undefined;
  disabled?: boolean | undefined;
}

/** A dropdown: a box that shows the choice, and a sheet with the list. Use it for a city or an area, never a free text box. */
export function SelectField({ label, value, options, onValueChange, placeholder = "Choose", closeLabel, disabled }: SelectFieldProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const [open, setOpen] = useState(false);
  const chosen = options.find((o) => o.value === value);
  return (
    <>
      <PressableScale scale="none" role="button" aria-label={`${label}, ${chosen ? chosen.label : placeholder}`} aria-haspopup="listbox" aria-expanded={open} disabled={disabled} onPress={() => setOpen(true)} style={{ flexDirection: "row", alignItems: "center", gap: space["2"], minHeight: size.control, paddingHorizontal: space["4"], ...sticker(theme.name, { radius: "control", shadow: "none" }), opacity: disabled ? 0.5 : 1 }}>
        <Text tone={chosen ? "default" : "muted"} numberOfLines={1} style={{ flex: 1 }}>
          {chosen ? chosen.label : placeholder}
        </Text>
        <ChevronDown size={size.icon} color={c.fgMuted} strokeWidth={border.sticker} aria-hidden />
      </PressableScale>
      <Sheet open={open} onClose={() => setOpen(false)} title={label} closeLabel={closeLabel}>
        <ScrollView style={{ maxHeight: size.avatarLg * 6 }}>
          {options.map((o) => (
            <PressableScale key={o.value} scale="none" role="radio" aria-checked={o.value === value} aria-label={o.label} onPress={() => { onValueChange(o.value); setOpen(false); }} style={{ flexDirection: "row", alignItems: "center", gap: space["3"], minHeight: size.row + space["2"], borderBottomWidth: border.hairline, borderBottomColor: c.line }}>
              <Text style={{ flex: 1 }} variant={o.value === value ? "label" : "body"}>
                {o.label}
              </Text>
              {o.value === value ? <Check size={size.icon} color={c.action} strokeWidth={border.sticker} aria-hidden /> : null}
            </PressableScale>
          ))}
        </ScrollView>
      </Sheet>
    </>
  );
}
