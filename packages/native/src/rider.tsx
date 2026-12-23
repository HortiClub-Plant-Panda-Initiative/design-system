import { Camera, Check, Clock, MapPin, Phone, Truck } from "lucide-react-native";
import type { ReactNode } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import { Button } from "./button.js";
import { Price } from "./commerce.js";
import { size, space, sticker, themes, type StatusTone } from "./core.js";
import { StatusLabel } from "./display.js";
import { Icon } from "./icon.js";
import { PressableScale } from "./press.js";
import { MessageTicks, type MessageStatus } from "./chat.js";
import { Text } from "./text.js";
import { useNpTheme } from "./theme.js";

/* ---------------------------------------------------------------- OnlineToggle */

export interface OnlineToggleProps {
  online: boolean;
  onChange: (online: boolean) => void;
  disabled?: boolean | undefined;
  /** Shown under the title while the change is being saved. */
  busy?: boolean | undefined;
  style?: StyleProp<ViewStyle>;
}

/** The large on duty switch at the top of the rider's home. One tap puts the rider online or offline. */
export function OnlineToggle({ online, onChange, disabled, busy, style }: OnlineToggleProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  return (
    <PressableScale
      role="switch"
      aria-checked={online}
      aria-label={online ? "On duty" : "Off duty"}
      disabled={disabled || busy}
      onPress={() => onChange(!online)}
      style={[{ flexDirection: "row", alignItems: "center", gap: space["3"], padding: space["4"], minHeight: size.row * 1.5, ...sticker(theme.name, { radius: "card", shadow: "md", fill: online ? "surface" : "bg" }) }, style]}
    >
      <View style={{ width: size.avatarLg, height: size.avatarLg, borderRadius: size.avatarLg, alignItems: "center", justifyContent: "center", backgroundColor: online ? c.success : c.border }}>
        <Icon icon={Check} size="lg" />
      </View>
      <View style={{ flex: 1, gap: space["0.5"] }}>
        <Text variant="h3">{online ? "On duty" : "Off duty"}</Text>
        <Text variant="small" tone="muted">
          {busy ? "Saving" : online ? "You can get delivery offers. Tap to stop." : "Tap to start getting offers."}
        </Text>
      </View>
    </PressableScale>
  );
}

/* ---------------------------------------------------------------- OfferCard */

export interface OfferCardProps {
  /** The nursery's name. */
  nurseryName: string;
  /** Where the plants go, for example "DHA Phase 5". Never the full address. */
  dropArea: string;
  /** Distance from the rider to the nursery, already formatted, for example "1.2 km". Leave out when not known. */
  pickupDistance?: string | undefined;
  /** The ride from the nursery to the drop, already formatted. Leave out when not known. */
  tripDistance?: string | undefined;
  /** For example "3 plants and 1 pot". */
  itemsSummary: string;
  /** What the rider earns for this delivery. Leave out when the server does not send it yet. */
  earning?: number | undefined;
  /** Cash to collect from the customer. Leave out when the customer has paid. */
  cashToCollect?: number | undefined;
  /** Whole seconds left before the offer goes to another rider. */
  secondsLeft?: number | undefined;
  /** A warning line, for example "This is your second order. Check you have space." */
  note?: string | undefined;
  onAccept: () => void;
  onDecline: () => void;
  busy?: boolean | undefined;
  style?: StyleProp<ViewStyle>;
}

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** One delivery offer: where from, where to, how much the rider earns, how long to answer, and the two big buttons. */
export function OfferCard({ nurseryName, dropArea, pickupDistance, tripDistance, itemsSummary, earning, cashToCollect, secondsLeft, note, onAccept, onDecline, busy, style }: OfferCardProps) {
  const theme = useNpTheme();
  const urgent = secondsLeft !== undefined && secondsLeft <= 20;
  return (
    <View accessible={false} style={[{ padding: space["4"], gap: space["3"], ...sticker(theme.name, { radius: "card", shadow: "lg" }) }, style]}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space["2"] }}>
        <Text variant="h3" role="heading" aria-level={3} style={{ flex: 1 }}>
          New delivery
        </Text>
        {secondsLeft !== undefined ? (
          <StatusLabel tone={urgent ? "danger" : "info"} icon={Clock}>
            {mmss(Math.max(0, secondsLeft))}
          </StatusLabel>
        ) : null}
      </View>
      <View style={{ gap: space["1"] }}>
        <Meta icon={Truck} text={pickupDistance ? `Collect from ${nurseryName}, ${pickupDistance} away` : `Collect from ${nurseryName}`} />
        <Meta icon={MapPin} text={tripDistance ? `Deliver to ${dropArea}, ${tripDistance} trip` : `Deliver to ${dropArea}`} />
        <Text>{itemsSummary}</Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space["2"] }}>
        {earning !== undefined ? (
          <View>
            <Text variant="small" tone="muted">
              You earn
            </Text>
            <Price amount={earning} />
          </View>
        ) : (
          <View />
        )}
        {cashToCollect ? (
          <View style={{ alignItems: "flex-end" }}>
            <Text variant="small" tone="muted">
              Collect cash
            </Text>
            <Price amount={cashToCollect} />
          </View>
        ) : null}
      </View>
      {note ? (
        <Text variant="small" tone="danger">
          {note}
        </Text>
      ) : null}
      <View style={{ gap: space["2"] }}>
        <Button size="large" block disabled={busy} onPress={onAccept}>
          Accept
        </Button>
        <Button size="large" block variant="secondary" disabled={busy} onPress={onDecline}>
          Decline
        </Button>
      </View>
    </View>
  );
}

function Meta({ icon, text }: { icon: typeof Truck; text: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: space["2"] }}>
      <Icon icon={icon} size="sm" />
      <Text variant="small" style={{ flex: 1 }}>
        {text}
      </Text>
    </View>
  );
}

/* ---------------------------------------------------------------- DocumentTile */

export type DocumentState = "missing" | "uploaded" | "approved" | "rejected";

const DOC_STATE: Record<DocumentState, { tone: StatusTone; label: string }> = {
  missing: { tone: "neutral", label: "Not added" },
  uploaded: { tone: "info", label: "Waiting for review" },
  approved: { tone: "success", label: "Approved" },
  rejected: { tone: "danger", label: "Needs a new photo" },
};

export interface DocumentTileProps {
  /** For example "CNIC front". */
  title: string;
  state: DocumentState;
  /** The reviewer's reason when the state is rejected. */
  reason?: string | undefined;
  /** The thumbnail of the photo, when there is one. */
  preview?: ReactNode;
  /** Opens the camera or the photo picker. */
  onPick: () => void;
  busy?: boolean | undefined;
}

/** One required document in onboarding: its name, its state and a button to add or retake the photo. */
export function DocumentTile({ title, state, reason, preview, onPick, busy }: DocumentTileProps) {
  const theme = useNpTheme();
  const info = DOC_STATE[state];
  const locked = state === "approved";
  return (
    <View style={{ padding: space["3"], gap: space["2"], ...sticker(theme.name, { radius: "card", shadow: "sm", ...(state === "rejected" ? { borderColor: "danger" as const } : {}) }) }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space["3"] }}>
        {preview ? <View style={{ width: size.row, height: size.row, overflow: "hidden" }}>{preview}</View> : null}
        <View style={{ flex: 1, gap: space["1"], alignItems: "flex-start" }}>
          <Text variant="label">{title}</Text>
          <StatusLabel tone={info.tone}>{info.label}</StatusLabel>
        </View>
      </View>
      {state === "rejected" && reason ? (
        <Text variant="small" tone="danger">
          {reason}
        </Text>
      ) : null}
      {locked ? null : (
        <Button variant="secondary" block disabled={busy} onPress={onPick} aria-label={`${state === "missing" ? "Add" : "Retake"} ${title}`}>
          <Icon icon={Camera} size="sm" />
          <Text variant="label">{state === "missing" ? "Add photo" : "Retake photo"}</Text>
        </Button>
      )}
    </View>
  );
}

/* ---------------------------------------------------------------- ContactRow */

export interface ContactRowProps {
  /** For example "Nursery" or "Customer". */
  role: string;
  name: string;
  /** Called when the rider taps Call. The app opens the dialler. */
  onCall: () => void;
  disabled?: boolean | undefined;
}

/** A person on the delivery with a Call button. */
export function ContactRow({ role, name, onCall, disabled }: ContactRowProps) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space["3"], paddingVertical: space["2"] }}>
      <View style={{ flex: 1 }}>
        <Text variant="small" tone="muted">
          {role}
        </Text>
        <Text variant="label">{name}</Text>
      </View>
      <Button variant="secondary" disabled={disabled} onPress={onCall} aria-label={`Call ${name}`}>
        <Icon icon={Phone} size="sm" />
        <Text variant="label">Call</Text>
      </Button>
    </View>
  );
}

/* ---------------------------------------------------------------- MessageBubble */

export interface MessageBubbleProps {
  /** True for the signed-in person's own messages. They sit on the end side with the lime tint. */
  mine: boolean;
  /** Who wrote it. Shown above messages from others. */
  sender?: string | undefined;
  /** Already formatted, for example "2:10 pm". */
  time: string;
  /** The words. */
  text?: string | undefined;
  /** Photos or files under the words. */
  children?: ReactNode;
  /** Your own message only: a clock while it sends, one tick sent, two ticks read, an alert when it failed. */
  status?: MessageStatus | undefined;
  /** Shown with a failed message: tapping it sends the message again. */
  onRetry?: (() => void) | undefined;
}

/** One message in a chat. Your own are on the right with the lime tint and the word You, so colour never works alone. */
export function MessageBubble({ mine, sender, time, text, children, status, onRetry }: MessageBubbleProps) {
  const theme = useNpTheme();
  return (
    <View style={{ alignItems: mine ? "flex-end" : "flex-start" }}>
      <View accessible aria-label={`${mine ? "You" : (sender ?? "Message")}, ${time}. ${text ?? ""}`} style={{ maxWidth: "85%", padding: space["3"], gap: space["1"], ...sticker(theme.name, { radius: "card", shadow: "none", fill: mine ? "tint" : "surface" }) }}>
        <Text variant="small" tone="muted">
          {mine ? "You" : (sender ?? "")}
        </Text>
        {text ? <Text>{text}</Text> : null}
        {children}
        <View style={{ flexDirection: "row", alignItems: "center", gap: space["1"], alignSelf: "flex-end" }}>
          <Text variant="small" tone="muted">
            {time}
          </Text>
          {mine && status ? <MessageTicks status={status} /> : null}
        </View>
        {mine && status === "failed" && onRetry ? (
          <PressableScale onPress={onRetry} accessibilityRole="button" accessibilityLabel="Not sent. Tap to try again." hitSlop={space["2"]}>
            <Text variant="small" tone="danger">Not sent. Tap to try again.</Text>
          </PressableScale>
        ) : null}
      </View>
    </View>
  );
}
