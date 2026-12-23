import { formatPrice } from "@nurserypanda/tokens/format";
import {
  BellRing,
  Image as ImageIcon,
  Trash,
} from "lucide-react-native";
import { useState, type ReactNode } from "react";
import {
  Image as RNImage,
  Modal,
  ScrollView,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { Button } from "./button.js";
import { IconButton, QuantityStepper, Switch } from "./controls.js";
import { Price } from "./commerce.js";
import {
  border,
  radius,
  size,
  space,
  statusColors,
  sticker,
  themes,
  type StatusTone,
} from "./core.js";
import { Progress, StatusLabel } from "./display.js";
import { Icon } from "./icon.js";
import { PressableScale } from "./press.js";
import { Sheet } from "./overlay.js";
import { Text } from "./text.js";
import { useNpTheme } from "./theme.js";

/* ---------------------------------------------------------------- StickyActionBar */

export interface StickyActionBarProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** The Save and Cancel row of a long form. Put it in the footer of a Screen so it stays at the bottom while the form scrolls. */
export function StickyActionBar({ children, style }: StickyActionBarProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        {
          flexDirection: "row",
          gap: space["3"],
          padding: space["4"],
          paddingBottom: space["4"] + insets.bottom,
          backgroundColor: c.surface,
          borderTopWidth: border.sticker,
          borderTopColor: c.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

/* ---------------------------------------------------------------- VendorOrderCard */

export type VendorOrderStage =
  | "new"
  | "preparing"
  | "ready"
  | "with-rider"
  | "done"
  | "cancelled";

const STAGE: Record<
  VendorOrderStage,
  { tone: StatusTone; label: string; pickupLabel?: string }
> = {
  new: { tone: "warning", label: "New" },
  preparing: { tone: "info", label: "Preparing" },
  ready: {
    tone: "success",
    label: "Ready for the rider",
    pickupLabel: "Ready to collect",
  },
  "with-rider": { tone: "info", label: "With the rider" },
  done: { tone: "success", label: "Delivered", pickupLabel: "Picked up" },
  cancelled: { tone: "danger", label: "Cancelled" },
};

export interface VendorOrderCardProps {
  orderNumber: string;
  /** First name only. */
  customerName: string;
  stage: VendorOrderStage;
  pickup?: boolean | undefined;
  /** For example "2 plants and 1 pot". */
  itemsSummary: string;
  total: number;
  /** Whole minutes since the order was placed. */
  minutesWaiting: number;
  /** For example "Pay on delivery". */
  paymentNote?: string | undefined;
  /** Past this many minutes the waiting time turns red. Default 3. */
  urgentAfter?: number | undefined;
  onPress?: (() => void) | undefined;
  /** The big buttons, such as Accept and Reject. */
  actions?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** One order in the nursery's list: who, what, how much, how long it has waited, and the next step. */
export function VendorOrderCard({
  orderNumber,
  customerName,
  stage,
  pickup = false,
  itemsSummary,
  total,
  minutesWaiting,
  paymentNote,
  urgentAfter = 3,
  onPress,
  actions,
  style,
}: VendorOrderCardProps) {
  const theme = useNpTheme();
  const waiting = stage === "new";
  const info = STAGE[stage];
  const urgent = waiting && minutesWaiting >= urgentAfter;
  const label = (pickup ? info.pickupLabel : undefined) ?? info.label;
  return (
    <View
      style={[
        {
          padding: space["4"],
          gap: space["2"],
          ...sticker(theme.name, {
            radius: "card",
            shadow: "md",
            ...(urgent ? { borderColor: "danger" as const } : {}),
          }),
        },
        style,
      ]}
    >
      <PressableScale
        scale="none"
        role="link"
        disabled={!onPress}
        onPress={onPress}
        aria-label={`${customerName}, order ${orderNumber}, ${label}`}
        style={{ gap: space["2"] }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: space["2"],
          }}
        >
          <Text variant="h3" role="heading" aria-level={3} style={{ flex: 1 }}>
            {customerName}
          </Text>
          <StatusLabel tone={info.tone}>{label}</StatusLabel>
        </View>
        <Text variant="small" tone={urgent ? "danger" : "muted"}>
          {`Order ${orderNumber}, ${pickup ? "pickup" : "delivery"}${waiting ? `, waiting ${minutesWaiting} min` : ""}`}
        </Text>
        <Text>{itemsSummary}</Text>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: space["2"],
            flexWrap: "wrap",
          }}
        >
          <Price amount={total} />
          {paymentNote ? (
            <Text variant="small" tone="muted">
              {paymentNote}
            </Text>
          ) : null}
        </View>
      </PressableScale>
      {actions ? (
        <View style={{ gap: space["2"], marginTop: space["1"] }}>
          {actions}
        </View>
      ) : null}
    </View>
  );
}

/* ---------------------------------------------------------------- NewOrderAlert */

export interface NewOrderAlertProps {
  open: boolean;
  orderNumber: string;
  customerName: string;
  itemsSummary: string;
  total: number;
  pickup?: boolean | undefined;
  /** Seconds since the order was placed. Past 180 the alert shows a red line. */
  waitingSeconds?: number | undefined;
  onAccept: () => void;
  onReject: () => void;
  /** Opens the order without answering it. */
  onOpen: () => void;
  /** True while the answer is being sent: Accept shows it is working and the other buttons stop. */
  busy?: boolean | undefined;
}

/** The full-screen new order alert. The back gesture does not close it: the nursery has to accept, reject or open the order. The sound lives in the app, not here. */
export function NewOrderAlert({
  open,
  orderNumber,
  customerName,
  itemsSummary,
  total,
  pickup = false,
  waitingSeconds = 0,
  onAccept,
  onReject,
  onOpen,
  busy = false,
}: NewOrderAlertProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const late = waitingSeconds >= 180;
  return (
    <Modal
      visible={open}
      animationType="fade"
      onRequestClose={() => {}}
      statusBarTranslucent
      aria-label="New order"
    >
      <SafeAreaProvider>
        <View
          role="alertdialog"
          aria-modal
          accessibilityViewIsModal
          style={{
            flex: 1,
            backgroundColor: c.bg,
            justifyContent: "center",
            padding: space["5"],
            gap: space["4"],
          }}
        >
          <View style={{ alignItems: "center", gap: space["3"] }}>
            <View
              style={{
                width: size.row,
                height: size.row,
                borderRadius: size.row,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: statusColors(theme.name, "warning").tint,
              }}
            >
              <Icon icon={BellRing} size="lg" />
            </View>
            <Text variant="h1" role="heading" aria-level={1}>
              New order
            </Text>
            <Text tone="muted" style={{ textAlign: "center" }}>
              {`${customerName}, order ${orderNumber}. ${itemsSummary}. ${pickup ? "Customer collects." : "Delivery."}`}
            </Text>
            <Price amount={total} size="large" />
            {late ? (
              <Text tone="danger" role="status">
                This order has been waiting more than 3 minutes.
              </Text>
            ) : null}
          </View>
          <View style={{ gap: space["3"] }}>
            <Button size="large" block loading={busy} onPress={onAccept}>
              Accept
            </Button>
            <Button size="large" block variant="secondary" disabled={busy} onPress={onReject}>
              Reject
            </Button>
            <Button block variant="secondary" disabled={busy} onPress={onOpen}>
              Open order
            </Button>
          </View>
        </View>
      </SafeAreaProvider>
    </Modal>
  );
}

/* ---------------------------------------------------------------- HoursEditor */

export interface DayHours {
  /** False when the nursery is closed that day. */
  open: boolean;
  /** 24-hour "HH:MM". */
  from: string;
  to: string;
}

export interface HoursEditorProps {
  /** Seven days, Monday first. */
  value: DayHours[];
  onChange: (next: DayHours[]) => void;
}

const DAY_NAMES = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
const TIMES = Array.from(
  { length: 48 },
  (_, i) =>
    `${String(Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`,
);

/** "19:00" as "7:00 PM". Values stay 24-hour "HH:MM"; only what a person reads is 12-hour. */
export function twelveHour(time: string): string {
  const [h = "0", m = "00"] = time.split(":");
  const hour = Number(h);
  const suffix = hour >= 12 ? "PM" : "AM";
  return `${hour % 12 === 0 ? 12 : hour % 12}:${m} ${suffix}`;
}

/** Opening hours for the week: a switch and two times for each day, and one key to copy Monday to every day. Times are picked in 30 minute steps and read on a 12-hour clock. */
export function HoursEditor({ value, onChange }: HoursEditorProps) {
  const [picking, setPicking] = useState<{
    day: number;
    field: "from" | "to";
  } | null>(null);
  const set = (index: number, patch: Partial<DayHours>) =>
    onChange(value.map((d, i) => (i === index ? { ...d, ...patch } : d)));
  const first = value[0];
  const day = picking ? value[picking.day] : undefined;
  return (
    <View style={{ gap: space["3"] }}>
      {value.map((d, i) => (
        <View key={DAY_NAMES[i]} style={{ gap: space["2"] }}>
          <Switch
            label={DAY_NAMES[i] ?? ""}
            value={d.open}
            onValueChange={(open) => set(i, { open })}
          />
          {d.open ? (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: space["2"],
              }}
            >
              <Button
                variant="secondary"
                aria-label={`${DAY_NAMES[i]} opens at ${twelveHour(d.from)}`}
                onPress={() => setPicking({ day: i, field: "from" })}
              >
                {twelveHour(d.from)}
              </Button>
              <Text aria-hidden>to</Text>
              <Button
                variant="secondary"
                aria-label={`${DAY_NAMES[i]} closes at ${twelveHour(d.to)}`}
                onPress={() => setPicking({ day: i, field: "to" })}
              >
                {twelveHour(d.to)}
              </Button>
            </View>
          ) : (
            <Text tone="muted">Closed</Text>
          )}
        </View>
      ))}
      {first ? (
        <Button
          variant="secondary"
          onPress={() => onChange(value.map(() => ({ ...first })))}
        >
          Copy Monday to all days
        </Button>
      ) : null}
      <Sheet
        open={picking !== null}
        onClose={() => setPicking(null)}
        title={
          picking
            ? `${DAY_NAMES[picking.day]} ${picking.field === "from" ? "opens" : "closes"}`
            : "Time"
        }
      >
        <ScrollView
          style={{ maxHeight: size.row * 6 }}
          contentContainerStyle={{ gap: space["2"] }}
        >
          {TIMES.map((time) => (
            <Button
              key={time}
              variant={
                picking && day && day[picking.field] === time
                  ? "primary"
                  : "secondary"
              }
              onPress={() => {
                if (picking) set(picking.day, { [picking.field]: time });
                setPicking(null);
              }}
            >
              {twelveHour(time)}
            </Button>
          ))}
        </ScrollView>
      </Sheet>
    </View>
  );
}

/* ---------------------------------------------------------------- ImageUpload */

export interface ImageUploadProps {
  label: string;
  /** Address of the current image. */
  value?: string | undefined;
  status?: "idle" | "uploading" | "error" | undefined;
  /** 0 to 100 while uploading. */
  progress?: number | undefined;
  /** What went wrong and what to do, for example "The photo is over 5 MB. Choose a smaller one." */
  error?: string | undefined;
  /** The app opens the camera or gallery here. The design system holds no picker of its own. */
  onPick: () => void;
  onRemove?: (() => void) | undefined;
  /** A wide banner or a square logo. */
  shape?: "square" | "banner" | undefined;
}

/** Pick a photo, see it, watch it upload, and remove it. */
export function ImageUpload({
  label,
  value,
  status = "idle",
  progress,
  error,
  onPick,
  onRemove,
  shape = "square",
}: ImageUploadProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const uploading = status === "uploading";
  return (
    <View style={{ gap: space["2"] }}>
      <Text variant="label">{label}</Text>
      <View
        style={{
          aspectRatio: shape === "banner" ? 3 : 1,
          // A square preview stays a sensible size on a phone instead of filling the width.
          ...(shape === "banner" ? null : { width: space["24"] * 2, maxWidth: "100%" }),
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          backgroundColor: c.surface2,
          ...sticker(theme.name, { radius: "card", shadow: "none" }),
        }}
      >
        {value ? (
          <RNImage
            source={{ uri: value }}
            accessibilityLabel={label}
            accessibilityIgnoresInvertColors
            resizeMode="cover"
            style={{ width: "100%", height: "100%" }}
          />
        ) : (
          <Icon icon={ImageIcon} tone="muted" size="lg" />
        )}
      </View>
      {uploading ? (
        <Progress
          label={`Uploading ${label}`}
          value={progress ?? null}
          showValue
        />
      ) : null}
      {error ? (
        <Text tone="danger" role="alert">
          {error}
        </Text>
      ) : null}
      <View
        style={{ flexDirection: "row", alignItems: "center", gap: space["2"] }}
      >
        <Button variant="secondary" disabled={uploading} onPress={onPick}>
          <Icon icon={ImageIcon} />
          <Text variant="label">{value ? "Change" : "Choose photo"}</Text>
        </Button>
        {value && onRemove ? (
          <IconButton
            label={`Remove ${label}`}
            disabled={uploading}
            onPress={onRemove}
          >
            <Icon icon={Trash} />
          </IconButton>
        ) : null}
      </View>
    </View>
  );
}

/* ---------------------------------------------------------------- LedgerRow */

export type LedgerKind = "earning" | "payout" | "fee" | "refund";

export interface LedgerRowProps {
  kind: LedgerKind;
  /** For example "Order NP-1042". */
  title: string;
  /** Already formatted, for example "9 Dec". */
  date: string;
  /** A line under the title, such as "After 15% commission". */
  note?: string | undefined;
  /** Always positive. The kind says whether money came in or went out. */
  amount: number;
}

const LEDGER_LABEL: Record<LedgerKind, string> = {
  earning: "Earned",
  payout: "Paid out",
  fee: "Fee",
  refund: "Refunded",
};

/** One line of the money list: what happened, when, and the amount with its sign. */
export function LedgerRow({ kind, title, date, note, amount }: LedgerRowProps) {
  const incoming = kind === "earning";
  const meta = `${LEDGER_LABEL[kind]}, ${date}${note ? `. ${note}` : ""}`;
  const text = `${incoming ? "+" : "−"}${formatPrice(amount)}`;
  return (
    <View
      accessible
      aria-label={`${title}. ${meta}. ${incoming ? "Plus" : "Minus"} ${formatPrice(amount)}`}
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: space["3"],
        paddingVertical: space["3"],
      }}
    >
      <View style={{ flex: 1, gap: space["0.5"] }}>
        <Text variant="label">{title}</Text>
        <Text variant="small" tone="muted">
          {meta}
        </Text>
      </View>
      <Text variant="label" tone={incoming ? "success" : "default"} aria-hidden>
        {text}
      </Text>
    </View>
  );
}

/* ---------------------------------------------------------------- VendorPlantRow */

export interface VendorPlantRowProps {
  name: string;
  /** Address of the cover photo. */
  photoUrl?: string | undefined;
  /** For example "Indoor plants". */
  categoryName?: string | undefined;
  /** PKR, in whole rupees. */
  price: number;
  salePrice?: number | undefined;
  stock: number;
  /** At or below this many the row says Low stock. Default 5. */
  lowStockAt?: number | undefined;
  available: boolean;
  /** Shown as a badge, for example "Popular". */
  badge?: string | undefined;
  /** True while a change is being saved. The controls stop taking taps. */
  busy?: boolean | undefined;
  onStockChange: (stock: number) => void;
  onAvailableChange: (available: boolean) => void;
  /** Opens the edit screen. */
  onPress?: (() => void) | undefined;
  style?: StyleProp<ViewStyle>;
}

/** One plant in the nursery's list: photo, name, price, a stock stepper and an Available switch, so the two daily jobs take one tap. */
export function VendorPlantRow({
  name,
  photoUrl,
  categoryName,
  price,
  salePrice,
  stock,
  lowStockAt = 5,
  available,
  badge,
  busy = false,
  onStockChange,
  onAvailableChange,
  onPress,
  style,
}: VendorPlantRowProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const soldOut = stock <= 0;
  const low = !soldOut && stock <= lowStockAt;
  const sale = salePrice !== undefined && salePrice < price;
  return (
    <View
      aria-busy={busy}
      style={[
        {
          padding: space["4"],
          gap: space["3"],
          opacity: available ? 1 : 0.7,
          ...sticker(theme.name, { radius: "card", shadow: "sm" }),
        },
        style,
      ]}
    >
      <PressableScale
        scale="none"
        role="link"
        disabled={!onPress}
        onPress={onPress}
        aria-label={`Edit ${name}`}
        style={{ flexDirection: "row", gap: space["3"], alignItems: "center" }}
      >
        <View
          style={{
            width: size.avatarLg * 1.5,
            height: size.avatarLg * 1.5,
            overflow: "hidden",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: radius.control,
            borderWidth: border.sticker,
            borderColor: c.border,
            backgroundColor: c.surface2,
          }}
        >
          {photoUrl ? (
            <RNImage
              source={{ uri: photoUrl }}
              accessibilityIgnoresInvertColors
              resizeMode="cover"
              style={{ width: "100%", height: "100%" }}
            />
          ) : (
            <Icon icon={ImageIcon} tone="muted" />
          )}
        </View>
        <View style={{ flex: 1, gap: space["1"] }}>
          <Text variant="h3" role="heading" aria-level={3}>
            {name}
          </Text>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: space["2"],
              flexWrap: "wrap",
            }}
          >
            {categoryName ? (
              <Text variant="small" tone="muted">
                {categoryName}
              </Text>
            ) : null}
            <Price
              amount={sale ? salePrice : price}
              {...(sale ? { original: price } : {})}
            />
          </View>
          {soldOut || low || badge ? (
            <View
              style={{
                flexDirection: "row",
                gap: space["2"],
                flexWrap: "wrap",
              }}
            >
              {soldOut ? (
                <StatusLabel tone="danger">Sold out</StatusLabel>
              ) : null}
              {low ? <StatusLabel tone="warning">Low stock</StatusLabel> : null}
              {badge ? <StatusLabel tone="neutral">{badge}</StatusLabel> : null}
            </View>
          ) : null}
        </View>
      </PressableScale>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: space["3"],
          opacity: busy ? 0.6 : 1,
        }}
        pointerEvents={busy ? "none" : "auto"}
      >
        <QuantityStepper
          label={`${name} stock`}
          value={stock}
          min={0}
          max={9999}
          onValueChange={onStockChange}
        />
        <Switch
          label="Available"
          value={available}
          onValueChange={onAvailableChange}
        />
      </View>
    </View>
  );
}

/* ---------------------------------------------------------------- DurationField */

export interface DurationFieldProps {
  label: string;
  /** Total minutes. */
  value: number;
  onChange: (minutes: number) => void;
  /** Longest time that can be picked, in hours. Default 24. */
  maxHours?: number | undefined;
  /** Minutes step. Default 5. */
  minuteStep?: number | undefined;
  help?: string | undefined;
  error?: string | undefined;
}

const durationWords = (total: number): string => {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  const parts = [hours ? `${hours} ${hours === 1 ? "hour" : "hours"}` : "", minutes ? `${minutes} minutes` : ""].filter(Boolean);
  return parts.length ? parts.join(" ") : "0 minutes";
};

/** A time length picked from hours and minutes lists in a sheet, never typed. Shows the choice in words, for example "1 hour 30 minutes". */
export function DurationField({ label, value, onChange, maxHours = 24, minuteStep = 5, help, error }: DurationFieldProps) {
  const [open, setOpen] = useState(false);
  const hours = Math.floor(value / 60);
  const minutes = value % 60;
  const hourOptions = Array.from({ length: maxHours + 1 }, (_, i) => i);
  const minuteOptions = Array.from({ length: Math.floor(60 / minuteStep) }, (_, i) => i * minuteStep);
  if (!minuteOptions.includes(minutes)) minuteOptions.push(minutes);
  minuteOptions.sort((a, b) => a - b);
  const column = (title: string, options: number[], current: number, pick: (n: number) => void) => (
    <View style={{ flex: 1, gap: space["2"] }}>
      <Text variant="label">{title}</Text>
      <ScrollView style={{ maxHeight: size.row * 5 }} contentContainerStyle={{ gap: space["2"] }}>
        {options.map((n) => (
          <Button key={n} variant={n === current ? "primary" : "secondary"} aria-label={`${n} ${title.toLowerCase()}`} onPress={() => pick(n)}>
            {String(n)}
          </Button>
        ))}
      </ScrollView>
    </View>
  );
  return (
    <View style={{ gap: space["2"] }}>
      <Text variant="label">{label}</Text>
      <Button variant="secondary" aria-label={`${label}: ${durationWords(value)}. Change`} onPress={() => setOpen(true)}>
        {durationWords(value)}
      </Button>
      {help && !error ? (
        <Text variant="small" tone="muted">
          {help}
        </Text>
      ) : null}
      {error ? (
        <Text variant="small" tone="danger" role="alert">
          {error}
        </Text>
      ) : null}
      <Sheet open={open} onClose={() => setOpen(false)} title={label}>
        <View style={{ gap: space["3"] }}>
          <View style={{ flexDirection: "row", gap: space["3"] }}>
            {column("Hours", hourOptions, hours, (h) => onChange(h * 60 + minutes))}
            {column("Minutes", minuteOptions, minutes, (m) => onChange(hours * 60 + m))}
          </View>
          <Text tone="muted">{durationWords(value)}</Text>
          <Button block onPress={() => setOpen(false)}>
            Done
          </Button>
        </View>
      </Sheet>
    </View>
  );
}
