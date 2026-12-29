import { DELIVERY_STEP_LABEL, deliveryStepState, deliveryTimelineSteps, discountPercent, ORDER_FLOW, ORDER_STATUS_META, ORDER_STEP_LABEL, stepState, timelineSteps, type DeliveryStage, type DeliveryStep, type OrderStatus } from "@nurserypanda/tokens/commerce";
import { formatPrice } from "@nurserypanda/tokens/format";
import { Bike, Check, ChevronDown, ChevronUp, CircleCheck, Clock, House, MapPin, Minus, Navigation, Package, RotateCcw, ShoppingBag, Sprout, Trash, TriangleAlert, Truck, X, type LucideIcon } from "lucide-react-native";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Image, View, type StyleProp, type ViewStyle } from "react-native";
import { Button } from "./button.js";
import { ChipGroup, ChipGroupItem, IconButton, QuantityStepper } from "./controls.js";
import { border, radius, size, space, sticker, themes } from "./core.js";
import { Rating, StatusLabel, Tag } from "./display.js";
import { Icon } from "./icon.js";
import { PressableScale } from "./press.js";
import { Text } from "./text.js";
import { useNpTheme } from "./theme.js";

export { discountPercent };
export type { DeliveryStage, OrderStatus };

/* ---------------------------------------------------------------- Price */

export interface PriceProps {
  amount: number;
  /** The price before the discount. Shown struck through. */
  original?: number | undefined;
  size?: "default" | "large" | undefined;
}

/** "PKR 1,200" (decision 13C), with the old price struck through when there is a discount. */
export function Price({ amount, original, size: s = "default" }: PriceProps) {
  const was = original !== undefined && original > amount;
  const spoken = was ? `${formatPrice(amount)}, was ${formatPrice(original)}` : formatPrice(amount);
  return (
    <View accessible role="group" aria-label={spoken} style={{ flexDirection: "row", alignItems: "baseline", gap: space["2"], flexWrap: "wrap" }}>
      <Text variant={s === "large" ? "h2" : "label"} aria-hidden>
        {formatPrice(amount)}
      </Text>
      {was ? (
        <Text variant="small" tone="subtle" aria-hidden style={{ textDecorationLine: "line-through" }}>
          {formatPrice(original)}
        </Text>
      ) : null}
    </View>
  );
}

/* ---------------------------------------------------------------- Photo helper */

function Photo({ uri, label, ratio }: { uri?: string | undefined; label?: string | undefined; ratio: number }) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  return (
    <View style={{ aspectRatio: ratio, backgroundColor: c.surface2, borderBottomWidth: border.sticker, borderBottomColor: c.border }}>
      {uri ? <Image source={{ uri }} accessibilityLabel={label ?? ""} accessibilityIgnoresInvertColors resizeMode="cover" style={{ width: "100%", height: "100%" }} /> : null}
    </View>
  );
}

const CARD_RATIO = 4 / 3;
const WIDE_RATIO = 16 / 9;

function cardStyle(theme: ReturnType<typeof useNpTheme>["name"]): ViewStyle {
  return { overflow: "hidden", ...sticker(theme, { radius: "card", shadow: "md" }) };
}

/* ---------------------------------------------------------------- PlantCard */

export interface PlantVariant {
  /** Stable id, for example "6in". */
  value: string;
  /** What the chip says, for example "6 in". */
  label: string;
  price: number;
  /** Price before the discount. */
  originalPrice?: number | undefined;
  outOfStock?: boolean | undefined;
}

export interface PlantCardProps {
  name: string;
  /** Opens the plant's screen. The size chips and the Add button work on their own. */
  onPress?: (() => void) | undefined;
  image?: string | undefined;
  imageAlt?: string | undefined;
  /** Care facts such as "Pet friendly". */
  tags?: string[] | undefined;
  /** One or more sizes. With one, the size chips are hidden. */
  variants: PlantVariant[];
  defaultVariant?: string | undefined;
  onVariantChange?: ((value: string) => void) | undefined;
  /** Called with the chosen variant value when the person presses Add to cart. */
  onAdd: (variant: string) => void;
  labels?: { add?: string; added?: string; outOfStock?: string; size?: string } | undefined;
  style?: StyleProp<ViewStyle>;
}

const ADDED_MS = 2000;

/** Decision 30D: the size picker is part of the card, so a plant goes in the cart from the grid. Add to cart turns into Added for two seconds. */
export function PlantCard({ name, onPress, image, imageAlt, tags, variants, defaultVariant, onVariantChange, onAdd, labels, style }: PlantCardProps) {
  const theme = useNpTheme();
  const text = { add: "Add to cart", added: "Added", outOfStock: "Out of stock", size: "Size", ...labels };
  const [chosen, setChosen] = useState(defaultVariant ?? variants.find((v) => !v.outOfStock)?.value ?? variants[0]?.value ?? "");
  const [justAdded, setJustAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const variant = variants.find((v) => v.value === chosen) ?? variants[0];
  if (!variant) return null;
  const off = discountPercent(variant.originalPrice, variant.price);
  return (
    <View style={[cardStyle(theme.name), style]}>
      <PressableScale scale="none" role="link" aria-label={name} disabled={!onPress} onPress={onPress}>
        <Photo uri={image} label={imageAlt ?? name} ratio={CARD_RATIO} />
        <View style={{ padding: space["4"], gap: space["2"] }}>
          <Text variant="h3" role="heading" aria-level={3}>
            {name}
          </Text>
          {tags?.length ? (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space["2"] }}>
              {tags.map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
            </View>
          ) : null}
        </View>
      </PressableScale>
      <View style={{ paddingHorizontal: space["4"], paddingBottom: space["4"], gap: space["3"] }}>
        {variants.length > 1 ? (
          <ChipGroup
            label={text.size}
            value={chosen}
            onValueChange={(v) => {
              if (!v) return;
              setChosen(v);
              onVariantChange?.(v);
            }}
          >
            {variants.map((v) => (
              <ChipGroupItem key={v.value} value={v.value} disabled={v.outOfStock}>
                {v.label}
              </ChipGroupItem>
            ))}
          </ChipGroup>
        ) : null}
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space["2"] }}>
          <Price amount={variant.price} original={variant.originalPrice} />
          {off > 0 ? <Tag tone="warm">{`${off}% off`}</Tag> : null}
        </View>
        <Button
          block
          variant={justAdded ? "secondary" : "primary"}
          disabled={variant.outOfStock}
          onPress={() => {
            onAdd(variant.value);
            setJustAdded(true);
            clearTimeout(timer.current);
            timer.current = setTimeout(() => setJustAdded(false), ADDED_MS);
          }}
          aria-live="polite"
        >
          {variant.outOfStock ? text.outOfStock : justAdded ? <AddedLabel label={text.added} /> : text.add}
        </Button>
      </View>
    </View>
  );
}

function AddedLabel({ label }: { label: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: space["2"] }}>
      <Icon icon={Sprout} />
      <Text variant="label">{label}</Text>
    </View>
  );
}

/* ---------------------------------------------------------------- NurseryCard */

export interface NurseryCardProps {
  name: string;
  onPress?: (() => void) | undefined;
  image?: string | undefined;
  imageAlt?: string | undefined;
  /** Neighbourhood, never a full address. */
  area: string;
  /** Left out until the customer's location is known; the card then shows no distance. */
  distanceKm?: number | undefined;
  /** Left out when the delivery time is not known yet. */
  etaMinutes?: number | undefined;
  rating?: number | undefined;
  reviewCount?: number | undefined;
  closed?: boolean | undefined;
  closedLabel?: string | undefined;
  /** The nursery is past the longest trip we deliver. The card says so. */
  tooFar?: boolean | undefined;
  tooFarLabel?: string | undefined;
  /** What delivery costs, already formatted, for example "PKR 99 delivery". Shown with the other facts. */
  feeLabel?: string | undefined;
  /** Short offers or facts, for example "PKR 200 off first order". Shown as tags under the facts. */
  tags?: string[] | undefined;
  style?: StyleProp<ViewStyle>;
}

/** Decision 29A: the photo leads. Rating, area, distance and delivery time are what customers use to choose a nursery. */
export function NurseryCard({ name, onPress, image, imageAlt, area, distanceKm, etaMinutes, rating, reviewCount, closed, closedLabel = "Closed now", tooFar = false, tooFarLabel = "Too far for delivery", feeLabel, tags, style }: NurseryCardProps) {
  const theme = useNpTheme();
  const km = distanceKm === undefined ? undefined : `${distanceKm.toFixed(1)} km`;
  const spoken = [name, area, km, etaMinutes === undefined ? undefined : `${etaMinutes} minutes`, feeLabel, ...(tags ?? []), closed ? closedLabel : undefined, tooFar ? tooFarLabel : undefined].filter(Boolean).join(", ");
  return (
    <PressableScale scale="default" role="link" aria-label={spoken} disabled={!onPress} onPress={onPress} style={[cardStyle(theme.name), style]}>
      <Photo uri={image} label={imageAlt ?? name} ratio={WIDE_RATIO} />
      <View style={{ padding: space["4"], gap: space["2"] }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space["2"] }}>
          <Text variant="h3" role="heading" aria-level={3} style={{ flex: 1 }}>
            {name}
          </Text>
          {closed ? <Tag>{closedLabel}</Tag> : null}
        </View>
        {rating !== undefined ? <Rating value={rating} size="sm" {...(reviewCount !== undefined ? { count: reviewCount } : {})} /> : null}
        <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: space["3"] }}>
          <Meta icon={MapPin} text={km === undefined ? area : `${area}, ${km}`} />
          {etaMinutes === undefined || tooFar ? null : <Meta icon={Clock} text={`${etaMinutes} min`} />}
          {tooFar ? <Meta icon={Truck} text={tooFarLabel} /> : null}
          {feeLabel && !tooFar ? <Meta icon={Truck} text={feeLabel} /> : null}
        </View>
        {tags?.length ? (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space["2"] }}>
            {tags.map((t) => (
              <Tag key={t} tone="warm">
                {t}
              </Tag>
            ))}
          </View>
        ) : null}
      </View>
    </PressableScale>
  );
}

function Meta({ icon, text }: { icon: LucideIcon; text: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: space["1"] }}>
      <Icon icon={icon} size="sm" tone="muted" />
      <Text variant="small" tone="muted">
        {text}
      </Text>
    </View>
  );
}

/* ---------------------------------------------------------------- CartItem */

export interface CartItemProps {
  name: string;
  /** For example "6 in". */
  variant?: string | undefined;
  image?: string | undefined;
  unitPrice: number;
  quantity: number;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
  max?: number | undefined;
  removeLabel?: string | undefined;
  onPress?: (() => void) | undefined;
}

/** One line of the cart: photo, name and size, stepper and line price. The stepper never goes below 1; the bin key removes the line. */
export function CartItem({ name, variant, image, unitPrice, quantity, onQuantityChange, onRemove, max, removeLabel, onPress }: CartItemProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  return (
    <View style={{ flexDirection: "row", gap: space["3"], padding: space["3"], ...sticker(theme.name, { radius: "card", shadow: "sm" }) }}>
      <PressableScale scale="none" role="link" aria-label={name} disabled={!onPress} onPress={onPress} style={{ width: size.avatarLg * 1.5, height: size.avatarLg * 1.5, overflow: "hidden", borderRadius: radius.control, borderWidth: border.sticker, borderColor: c.border, backgroundColor: c.surface2 }}>
        {image ? <Image source={{ uri: image }} accessibilityLabel="" resizeMode="cover" style={{ width: "100%", height: "100%" }} /> : null}
      </PressableScale>
      <View style={{ flex: 1, gap: space["2"] }}>
        <View style={{ flexDirection: "row", alignItems: "flex-start", gap: space["2"] }}>
          <View style={{ flex: 1 }}>
            <Text variant="label" numberOfLines={2}>
              {name}
            </Text>
            {variant ? (
              <Text variant="small" tone="muted">
                {variant}
              </Text>
            ) : null}
          </View>
          <IconButton label={removeLabel ?? `Remove ${name} from cart`} variant="ghost" onPress={onRemove}>
            <Icon icon={Trash} />
          </IconButton>
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", columnGap: space["2"], rowGap: space["2"] }}>
          <QuantityStepper value={quantity} onValueChange={onQuantityChange} min={1} {...(max !== undefined ? { max } : {})} label={`${name} quantity`} />
          <View style={{ alignItems: "flex-end", marginLeft: "auto" }}>
            <Price amount={unitPrice * quantity} />
            {quantity > 1 ? (
              <Text variant="caption" tone="muted">{`${formatPrice(unitPrice)} each`}</Text>
            ) : null}
          </View>
        </View>
      </View>
    </View>
  );
}

/* ---------------------------------------------------------------- LineItem */

export interface LineItemProps {
  name: string;
  /** For example "Large". */
  variant?: string | undefined;
  quantity: number;
  /** A photo of the plant. Without one the box stays empty. */
  image?: string | undefined;
  /** What the line costs, shown on the right. */
  total?: number | undefined;
}

/** One line of an order that is only read: photo, name and size, how many, and the price. No stepper, no bin. */
export function LineItem({ name, variant, quantity, image, total }: LineItemProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  return (
    <View accessible accessibilityLabel={`${quantity} ${name}${variant ? `, ${variant}` : ""}`} style={{ flexDirection: "row", alignItems: "center", gap: space["3"] }}>
      <View style={{ width: size.avatarLg, height: size.avatarLg, overflow: "hidden", borderRadius: radius.control, borderWidth: border.sticker, borderColor: c.border, backgroundColor: c.surface2, alignItems: "center", justifyContent: "center" }}>
        {image ? <Image source={{ uri: image }} accessibilityLabel="" resizeMode="cover" style={{ width: "100%", height: "100%" }} /> : <Icon icon={Sprout} />}
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="label" numberOfLines={2}>{`${quantity} × ${name}`}</Text>
        {variant ? (
          <Text variant="small" tone="muted">
            {variant}
          </Text>
        ) : null}
      </View>
      {total !== undefined ? <Price amount={total} /> : null}
    </View>
  );
}

/* ---------------------------------------------------------------- Orders */

const STATUS_ICON: Record<OrderStatus, LucideIcon> = { placed: ShoppingBag, packing: Package, "on-the-way": Truck, delivered: CircleCheck, cancelled: X, returning: RotateCcw, returned: Package };

/** The sticker label for an order state (decision 32B). The words and tones come from the shared rules. */
export function OrderStatusLabel({ status }: { status: OrderStatus }) {
  const info = ORDER_STATUS_META[status];
  return (
    <StatusLabel tone={info.tone} icon={STATUS_ICON[status]}>
      {info.label}
    </StatusLabel>
  );
}

export interface OrderCardProps {
  orderNumber: string;
  nurseryName: string;
  /** Already formatted for the person, for example "9 Dec, 2:10 pm". */
  placedAt: string;
  status: OrderStatus;
  /** For example "2 plants and 1 pot". */
  itemsSummary: string;
  total: number;
  onPress?: (() => void) | undefined;
  /** Buttons at the bottom, such as Track order or Order again. */
  actions?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** One order in a list: number, nursery, when, state, what is in it, and the total. */
export function OrderCard({ orderNumber, nurseryName, placedAt, status, itemsSummary, total, onPress, actions, style }: OrderCardProps) {
  const theme = useNpTheme();
  return (
    <View style={[{ padding: space["4"], gap: space["2"], ...sticker(theme.name, { radius: "card", shadow: "md" }) }, style]}>
      <PressableScale scale="none" role="link" aria-label={`${nurseryName}, order ${orderNumber}, ${ORDER_STATUS_META[status].label}`} disabled={!onPress} onPress={onPress} style={{ gap: space["2"] }}>
        <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: space["2"] }}>
          <Text variant="h3" role="heading" aria-level={3} style={{ flex: 1 }}>
            {nurseryName}
          </Text>
          <OrderStatusLabel status={status} />
        </View>
        <Text variant="small" tone="muted">{`Order ${orderNumber}, ${placedAt}`}</Text>
        <Text>{itemsSummary}</Text>
      </PressableScale>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space["3"], flexWrap: "wrap", marginTop: space["1"] }}>
        <Price amount={total} />
        {actions ? <View style={{ flexDirection: "row", gap: space["2"] }}>{actions}</View> : null}
      </View>
    </View>
  );
}

const STEP_ICON: Record<(typeof ORDER_FLOW)[number], LucideIcon> = { placed: ShoppingBag, packing: Package, "on-the-way": Truck, delivered: House };

export interface OrderTimelineProps {
  status: OrderStatus;
  /** Time for each step that has happened, for example { placed: "2:10 pm" }. */
  times?: Partial<Record<OrderStatus, string>> | undefined;
  /** A line under a step, for example the rider's estimate under On the way. */
  details?: Partial<Record<OrderStatus, string>> | undefined;
  /** "vertical" lists every step with its time (33A). "bar" is the short four-step version for inside a card (33B). */
  layout?: "vertical" | "bar" | undefined;
  /** Name for screen readers. */
  label?: string | undefined;
}

/** How far an order has got (decision 33). The state is written in words as well as shown, so colour never works alone. */
export function OrderTimeline({ status, times, details, layout = "vertical", label = "Order progress" }: OrderTimelineProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const { steps, reached, tail } = timelineSteps(status, times);
  const dot = layout === "bar" ? size.badge : size.avatar - space["2"];
  const rows = steps.map((step, i) => ({ key: step, label: ORDER_STEP_LABEL[step], state: stepState(i, reached, status), icon: STEP_ICON[step], time: times?.[step], detail: details?.[step] }));
  const tailState = tail === "cancelled" ? ("cancelled" as const) : tail === "returning" ? ("now" as const) : ("done" as const);
  const items = tail ? [...rows, { key: tail, label: ORDER_STATUS_META[tail].label, state: tailState, icon: STATUS_ICON[tail], time: times?.[tail], detail: details?.[tail] }] : rows;
  const bar = layout === "bar";
  return (
    <View role="list" aria-label={label} style={{ flexDirection: bar ? "row" : "column", gap: bar ? space["1"] : 0 }}>
      {items.map((it, i) => {
        const last = i === items.length - 1;
        const fill = it.state === "done" ? c.action : it.state === "now" ? c.accent : it.state === "cancelled" ? c.dangerTint : c.surface;
        const ink = it.state === "done" ? c.onAction : it.state === "cancelled" ? c.danger : c.fg;
        const Glyph = it.state === "done" && !bar ? Check : it.icon;
        const spoken = it.state === "done" ? "Done" : it.state === "now" ? "Now" : it.state === "cancelled" ? "" : "Next";
        return (
          <View
            key={it.key}
            role="listitem"
            accessible
            accessibilityLabel={[it.label, spoken, it.time, it.detail].filter(Boolean).join(", ")}
            style={bar ? { flex: 1, alignItems: "center", gap: space["1"] } : { flexDirection: "row", gap: space["3"] }}
          >
            <View style={{ alignItems: "center" }}>
              <View style={{ width: dot, height: dot, alignItems: "center", justifyContent: "center", ...sticker(theme.name, { radius: "round", shadow: "none", fill: "surface" }), backgroundColor: fill, borderStyle: it.state === "next" ? "dashed" : "solid" }}>
                <Glyph size={size.iconSm} color={ink} strokeWidth={border.sticker} />
              </View>
              {!bar && !last ? <View style={{ width: border.sticker, flex: 1, minHeight: space["4"], backgroundColor: it.state === "done" ? c.action : c.line }} /> : null}
            </View>
            <View style={bar ? { alignItems: "center" } : { flex: 1, paddingBottom: last ? 0 : space["4"], paddingTop: space["1"] }}>
              <Text variant={bar ? "caption" : "label"} tone={it.state === "next" ? "muted" : "default"} style={bar ? { textAlign: "center" } : undefined}>
                {it.label}
              </Text>
              {!bar && it.time ? <Text variant="small" tone="muted">{it.time}</Text> : null}
              {!bar && it.detail ? <Text variant="small" tone="muted">{it.detail}</Text> : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const DELIVERY_ICON: Record<DeliveryStep, LucideIcon> = { placed: ShoppingBag, rider: Bike, collecting: Package, "on-the-way": Truck, nearby: Navigation, delivered: House };

export interface DeliveryTimelineProps {
  /** The stage the backend sends for an order delivered inside two days. */
  stage: DeliveryStage;
  /** Time for a step that has happened, for example { placed: "2:10 pm" }. */
  times?: Partial<Record<DeliveryStep, string>> | undefined;
  /** A line under a step, for example the day under Delivered. */
  details?: Partial<Record<DeliveryStep, string>> | undefined;
  /** Written under the Late row when the stage is DELAYED, for example "New arrival: Friday 1 Jan". */
  delayNote?: string | undefined;
  label?: string | undefined;
}

/** How far a delivery inside two days has got. A late order keeps its steps and ends with a Late row, so colour never works alone. */
export function DeliveryTimeline({ stage, times, details, delayNote, label = "Delivery progress" }: DeliveryTimelineProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const { steps, reached, delivered, delayed } = deliveryTimelineSteps(stage);
  const dot = size.avatar - space["2"];
  const rows = steps.map((step, i) => ({ key: step as string, label: DELIVERY_STEP_LABEL[step], state: (delayed && i === reached ? "next" : deliveryStepState(i, reached, delivered)) as "done" | "now" | "next" | "late", icon: DELIVERY_ICON[step], time: times?.[step], detail: details?.[step] }));
  const items = delayed ? [...rows, { key: "late", label: "Late", state: "late" as const, icon: TriangleAlert, time: undefined as string | undefined, detail: delayNote }] : rows;
  return (
    <View role="list" aria-label={label}>
      {items.map((it, i) => {
        const last = i === items.length - 1;
        const fill = it.state === "done" ? c.action : it.state === "now" ? c.accent : it.state === "late" ? c.warningTint : c.surface;
        const ink = it.state === "done" ? c.onAction : c.fg;
        const Glyph = it.state === "done" ? Check : it.icon;
        const spoken = it.state === "done" ? "Done" : it.state === "now" ? "Now" : it.state === "late" ? "" : "Next";
        return (
          <View key={it.key} role="listitem" accessible accessibilityLabel={[it.label, spoken, it.time, it.detail].filter(Boolean).join(", ")} style={{ flexDirection: "row", gap: space["3"] }}>
            <View style={{ alignItems: "center" }}>
              <View style={{ width: dot, height: dot, alignItems: "center", justifyContent: "center", ...sticker(theme.name, { radius: "round", shadow: "none", fill: "surface" }), backgroundColor: fill, borderStyle: it.state === "next" ? "dashed" : "solid" }}>
                <Glyph size={size.iconSm} color={ink} strokeWidth={border.sticker} />
              </View>
              {!last ? <View style={{ width: border.sticker, flex: 1, minHeight: space["4"], backgroundColor: it.state === "done" ? c.action : c.line }} /> : null}
            </View>
            <View style={{ flex: 1, paddingBottom: last ? 0 : space["4"], paddingTop: space["1"] }}>
              <Text variant="label" tone={it.state === "next" ? "muted" : "default"}>{it.label}</Text>
              {it.time ? <Text variant="small" tone="muted">{it.time}</Text> : null}
              {it.detail ? <Text variant="small" tone="muted">{it.detail}</Text> : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

/* ---------------------------------------------------------------- StatCard */

export interface StatCardProps {
  /** What is measured, for example "Orders today". */
  label: string;
  /** The number, already formatted. */
  value: string;
  /** How it changed. The arrow and the words carry it, so colour never works alone. */
  delta?: { value: string; direction: "up" | "down" | "flat"; comparedTo?: string | undefined; goodDirection?: "up" | "down" | undefined } | undefined;
  icon?: LucideIcon | undefined;
  /** A small chart, such as a Sparkline. */
  chart?: ReactNode;
}

/** One number that matters, with how it moved. */
export function StatCard({ label, value, delta, icon, chart }: StatCardProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const good = delta && delta.direction !== "flat" ? delta.direction === (delta.goodDirection ?? "up") : undefined;
  const spoken = delta ? `${delta.direction === "flat" ? "No change" : delta.direction === "up" ? "Up" : "Down"} ${delta.value}${delta.comparedTo ? ` ${delta.comparedTo}` : ""}` : "";
  const deltaColor = good === undefined ? c.fgMuted : good ? c.success : c.danger;
  return (
    <View style={{ gap: space["2"], padding: space["4"], ...sticker(theme.name, { radius: "card", shadow: "md" }) }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space["3"] }}>
        <Text variant="labelSm" tone="muted" style={{ flex: 1 }}>
          {label}
        </Text>
        {icon ? (
          <View style={{ width: size.badge, height: size.badge, alignItems: "center", justifyContent: "center", borderRadius: radius.control, backgroundColor: c.tint }}>
            <Icon icon={icon} size="sm" />
          </View>
        ) : null}
      </View>
      <Text variant="h2">
        {value}
      </Text>
      {delta ? (
        <View accessible role="group" aria-label={spoken} style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: space["2"] }}>
          <View style={{ flexDirection: "row", alignItems: "center" }} aria-hidden>
            {delta.direction === "flat" ? <Minus size={size.iconSm} color={deltaColor} strokeWidth={border.sticker} /> : delta.direction === "up" ? <ChevronUp size={size.iconSm} color={deltaColor} strokeWidth={border.sticker} /> : <ChevronDown size={size.iconSm} color={deltaColor} strokeWidth={border.sticker} />}
            <Text variant="label" style={{ color: deltaColor }}>
              {delta.value}
            </Text>
          </View>
          {delta.comparedTo ? (
            <Text variant="small" tone="muted" aria-hidden>
              {delta.comparedTo}
            </Text>
          ) : null}
        </View>
      ) : null}
      {chart ? <View style={{ marginTop: space["1"] }}>{chart}</View> : null}
    </View>
  );
}

/* ---------------------------------------------------------------- CartBar */

export interface CartBarProps {
  itemCount: number;
  /** The cart total, in PKR. */
  total: number;
  /** The nursery the cart belongs to. */
  nurseryName: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}

/** The bar that sits above the tab bar on a nursery page once the cart has plants. One tap opens the cart. */
export function CartBar({ itemCount, total, nurseryName, onPress, style }: CartBarProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const items = `${itemCount} ${itemCount === 1 ? "item" : "items"}`;
  return (
    <PressableScale
      role="button"
      aria-label={`View cart, ${items}, ${formatPrice(total)}, from ${nurseryName}`}
      onPress={onPress}
      style={[{ flexDirection: "row", alignItems: "center", gap: space["3"], padding: space["3"], ...sticker(theme.name, { radius: "card", shadow: "md", fill: "action", borderColor: "border" }) }, style]}
    >
      <View aria-hidden style={{ width: size.badge, height: size.badge, alignItems: "center", justifyContent: "center", borderRadius: radius.control, backgroundColor: c.onAction }}>
        <Text variant="labelSm" style={{ color: c.action }}>
          {String(itemCount)}
        </Text>
      </View>
      <View aria-hidden style={{ flex: 1 }}>
        <Text variant="label" style={{ color: c.onAction }}>
          View cart
        </Text>
        <Text variant="small" numberOfLines={1} style={{ color: c.onAction }}>
          {nurseryName}
        </Text>
      </View>
      <Text variant="label" aria-hidden style={{ color: c.onAction }}>
        {formatPrice(total)}
      </Text>
    </PressableScale>
  );
}

/* ---------------------------------------------------------------- VoucherCard */

export interface VoucherCardProps {
  /** What it gives, for example "PKR 200 off your first order". */
  title: string;
  /** The rule, for example "Orders from PKR 2,000. App orders only." */
  condition: string;
  /** The code the customer types, if there is one. Shown in plain text. */
  code?: string | undefined;
  /** When it ends, for example "Ends 31 Dec". */
  expires?: string | undefined;
  /** "Apply" at checkout, "Copy code" in the wallet. Leave out to show the card only. */
  actionLabel?: string | undefined;
  onAction?: (() => void) | undefined;
  /** An applied voucher shows a check and its action is off. */
  applied?: boolean | undefined;
  style?: StyleProp<ViewStyle>;
}

/** One offer: what it gives, the rule, the code and the end date. The state is written, so colour never works alone. */
export function VoucherCard({ title, condition, code, expires, actionLabel, onAction, applied, style }: VoucherCardProps) {
  const theme = useNpTheme();
  return (
    <View style={[{ padding: space["4"], gap: space["2"], ...sticker(theme.name, { radius: "card", shadow: "md" }) }, style]}>
      <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: space["2"] }}>
        <Text variant="h3" role="heading" aria-level={3} style={{ flex: 1 }}>
          {title}
        </Text>
        {applied ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: space["1"] }}>
            <Icon icon={Check} size="sm" />
            <Text variant="labelSm">Applied</Text>
          </View>
        ) : null}
      </View>
      <Text variant="small" tone="muted">
        {condition}
      </Text>
      {code ? <Tag>{`Code ${code}`}</Tag> : null}
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space["3"], flexWrap: "wrap", marginTop: space["1"] }}>
        {expires ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: space["1"] }}>
            <Icon icon={Clock} size="sm" />
            <Text variant="small" tone="muted">
              {expires}
            </Text>
          </View>
        ) : null}
        {actionLabel && onAction ? (
          <Button variant="secondary" disabled={applied} onPress={onAction}>
            {actionLabel}
          </Button>
        ) : null}
      </View>
    </View>
  );
}
