import { Check, CheckCheck, CircleAlert, Clock, Lock, Mic, Paperclip, Pause, Play, Send, Trash, ChevronUp } from "lucide-react-native";
import { useEffect, useMemo, useRef, useState } from "react";
import { PanResponder, View, type LayoutChangeEvent } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { IconButton, Input } from "./controls.js";
import { size, space, sticker, themes } from "./core.js";
import { useHaptics } from "./haptics.js";
import { Icon } from "./icon.js";
import { PressableScale } from "./press.js";
import { Text } from "./text.js";
import { useNpTheme } from "./theme.js";

/* ---------------------------------------------------------------- Ticks */

export type MessageStatus = "sending" | "sent" | "read" | "failed";

export interface MessageTicksProps {
  /** sending is a clock, sent is one tick, read is two ticks in the action colour, failed is an alert. */
  status: MessageStatus;
}

/** The small mark beside the time on your own message, like WhatsApp. The words are for screen readers, so colour never works alone. */
export function MessageTicks({ status }: MessageTicksProps) {
  const label = { sending: "Sending", sent: "Sent", read: "Read", failed: "Not sent" }[status];
  const glyph = { sending: Clock, sent: Check, read: CheckCheck, failed: CircleAlert }[status];
  const tone = status === "read" ? "action" : status === "failed" ? "danger" : "muted";
  return <Icon icon={glyph} size="sm" tone={tone} label={label} />;
}

/* ---------------------------------------------------------------- Waveform */

/** A steady set of bar heights (0.2 to 1) from a key, so the same voice note always draws the same shape. */
export function waveformFor(key: string, count = 32): number[] {
  let seed = 2166136261;
  for (let i = 0; i < key.length; i++) seed = Math.imul(seed ^ key.charCodeAt(i), 16777619) >>> 0;
  const bars: number[] = [];
  for (let i = 0; i < count; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    bars.push(0.2 + (seed / 4294967296) * 0.8);
  }
  return bars;
}

/** "0:07" for a number of seconds. */
export function voiceClock(seconds: number): string {
  const whole = Math.max(0, Math.round(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

/* ---------------------------------------------------------------- Voice note */

export type VoiceSpeed = 1 | 1.5 | 2;

export interface VoiceBubbleProps {
  /** Your own note, or one you received. */
  mine: boolean;
  playing: boolean;
  /** The file is still coming down or the player is starting. */
  loading?: boolean | undefined;
  /** The note could not be played. Shown instead of the time. */
  error?: string | undefined;
  /** 0 to 1. */
  progress: number;
  positionSeconds: number;
  durationSeconds: number;
  speed: VoiceSpeed;
  /** Bar heights, 0 to 1. Use waveformFor(key) when there is no real waveform. */
  bars: number[];
  onToggle: () => void;
  /** Called with 0 to 1 when the person taps or drags along the bars. */
  onSeek: (progress: number) => void;
  /** Cycle 1x, 1.5x, 2x. */
  onSpeed: () => void;
}

/** A voice note with play or pause, a waveform you can drag, the time and the speed, like WhatsApp. */
export function VoiceBubble({ mine, playing, loading, error, progress, positionSeconds, durationSeconds, speed, bars, onToggle, onSeek, onSpeed }: VoiceBubbleProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const width = useRef(0);
  const seek = useRef(onSeek);
  seek.current = onSeek;
  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (e) => width.current > 0 && seek.current(Math.min(1, Math.max(0, e.nativeEvent.locationX / width.current))),
        onPanResponderMove: (e) => width.current > 0 && seek.current(Math.min(1, Math.max(0, e.nativeEvent.locationX / width.current))),
      }),
    [],
  );
  const shown = playing || positionSeconds > 0 ? positionSeconds : durationSeconds;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: space["2"], minWidth: size.control * 5 }}>
      <IconButton label={playing ? "Pause voice note" : "Play voice note"} variant={mine ? "primary" : "secondary"} onPress={onToggle} disabled={loading === true}>
        <Icon icon={playing ? Pause : Play} tone={mine ? "inverse" : "default"} />
      </IconButton>
      <View style={{ flex: 1, gap: space["1"] }}>
        <View
          {...responder.panHandlers}
          onLayout={(e: LayoutChangeEvent) => {
            width.current = e.nativeEvent.layout.width;
          }}
          accessibilityRole="adjustable"
          aria-label="Voice note position"
          aria-valuenow={Math.round(progress * 100)}
          style={{ height: size.control, flexDirection: "row", alignItems: "center", gap: space["1"] }}
        >
          {bars.map((bar, index) => (
            <View
              key={index}
              style={{
                flex: 1,
                height: size.control * bar * 0.8,
                borderRadius: size.control,
                backgroundColor: (index + 0.5) / bars.length <= progress ? c.action : c.fgSubtle,
              }}
            />
          ))}
        </View>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Text variant="small" tone={error ? "danger" : "muted"}>
            {error ?? (loading ? "Loading" : voiceClock(shown))}
          </Text>
          <PressableScale onPress={onSpeed} accessibilityRole="button" accessibilityLabel={`Speed ${speed} times. Tap to change.`} hitSlop={space["2"]}>
            <Text variant="small" tone="muted">{`${speed}x`}</Text>
          </PressableScale>
        </View>
      </View>
    </View>
  );
}

/* ---------------------------------------------------------------- Composer */

/** How far you slide left to cancel and up to lock, and the shortest note that counts as a hold. */
const CANCEL_DISTANCE = 90;
const LOCK_DISTANCE = 70;
const SHORTEST_HOLD_MS = 500;

export interface ChatComposerProps {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  /** Opens the attach choices. Photos, camera and location go there, never the microphone. */
  onAttach: () => void;
  placeholder?: string | undefined;
  /** Sending a typed message is in progress. */
  sending?: boolean | undefined;
  /** Nothing can be written, for example the chat is closed. */
  disabled?: boolean | undefined;
  /** Photos or files waiting to be sent, shown above the bar. */
  tray?: React.ReactNode;
  /** Seconds recorded so far. The app owns the recorder and reports the time. */
  recordingSeconds: number;
  /** The finger went down on the mic. Start recording. */
  onRecordStart: () => void;
  /** The finger lifted, or Send was pressed on a locked recording. Stop and send. */
  onRecordSend: () => void;
  /** Slide to cancel, or the bin on a locked recording. Stop and throw it away. */
  onRecordCancel: () => void;
}

type Phase = "idle" | "holding" | "locked";

/**
 * The message bar, like WhatsApp: attach, a text box, and one button that is the mic when there is no text and Send when there is.
 * Hold the mic to record, let go to send, slide left to cancel, slide up to lock and keep recording hands free.
 */
export function ChatComposer({ value, onChangeText, onSend, onAttach, placeholder = "Write a message", sending, disabled, tray, recordingSeconds, onRecordStart, onRecordSend, onRecordCancel }: ChatComposerProps) {
  const theme = useNpTheme();
  const haptics = useHaptics();
  const insets = useSafeAreaInsets();
  const [phase, setPhase] = useState<Phase>("idle");
  const [cancelling, setCancelling] = useState(false);
  const [hint, setHint] = useState(false);
  const phaseRef = useRef<Phase>("idle");
  const startedAt = useRef(0);
  const cb = useRef({ onRecordStart, onRecordSend, onRecordCancel, haptics });
  cb.current = { onRecordStart, onRecordSend, onRecordCancel, haptics };
  const go = (next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  };
  useEffect(() => {
    if (!hint) return;
    const timer = setTimeout(() => setHint(false), 2500);
    return () => clearTimeout(timer);
  }, [hint]);
  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => phaseRef.current === "idle",
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          startedAt.current = Date.now();
          setHint(false);
          setCancelling(false);
          go("holding");
          cb.current.haptics.tap();
          cb.current.onRecordStart();
        },
        onPanResponderMove: (_e, g) => {
          if (phaseRef.current !== "holding") return;
          if (-g.dy > LOCK_DISTANCE) {
            go("locked");
            setCancelling(false);
            cb.current.haptics.success();
            return;
          }
          setCancelling(-g.dx > CANCEL_DISTANCE);
        },
        onPanResponderRelease: (_e, g) => {
          if (phaseRef.current !== "holding") return;
          const short = Date.now() - startedAt.current < SHORTEST_HOLD_MS;
          if (short || -g.dx > CANCEL_DISTANCE) {
            cb.current.haptics.warning();
            cb.current.onRecordCancel();
            if (short) setHint(true);
            go("idle");
          } else {
            cb.current.onRecordSend();
            go("idle");
          }
          setCancelling(false);
        },
        onPanResponderTerminate: () => {
          if (phaseRef.current === "holding") {
            cb.current.onRecordCancel();
            go("idle");
            setCancelling(false);
          }
        },
      }),
    [],
  );
  const c = themes[theme.name].colors;
  const hasText = value.trim().length > 0;
  const recording = phase !== "idle";
  const dot = <View style={{ width: space["2"], height: space["2"], borderRadius: size.control, backgroundColor: c.danger }} />;
  return (
    // The composer sits in a Screen footer, which owns its own bottom space: keep the message box above the phone's button or gesture bar.
    <View style={{ gap: space["2"], padding: space["3"], paddingBottom: space["3"] + insets.bottom }}>
      {tray}
      {hint ? <Text variant="small" tone="muted">Hold the microphone to record. Let go to send.</Text> : null}
      {phase === "holding" ? (
        <View style={{ alignItems: "flex-end" }}>
          <View style={{ alignItems: "center", gap: space["1"], padding: space["2"], ...sticker(theme.name, { radius: "round", shadow: "sm", fill: "surface" }) }}>
            <Icon icon={Lock} size="sm" />
            <Icon icon={ChevronUp} size="sm" tone="muted" />
          </View>
        </View>
      ) : null}
      <View style={{ flexDirection: "row", alignItems: "flex-end", gap: space["2"] }}>
        {recording ? (
          <View style={{ flex: 1, minHeight: size.control, flexDirection: "row", alignItems: "center", gap: space["2"], paddingHorizontal: space["3"], ...sticker(theme.name, { radius: "control", shadow: "none", fill: "surface" }) }}>
            {phase === "locked" ? (
              <IconButton label="Delete this voice note" variant="ghost" onPress={() => { cb.current.haptics.warning(); onRecordCancel(); go("idle"); }}>
                <Icon icon={Trash} tone="danger" />
              </IconButton>
            ) : (
              dot
            )}
            <Text variant="label" role="timer" aria-label={`Recording ${voiceClock(recordingSeconds)}`}>{voiceClock(recordingSeconds)}</Text>
            <View style={{ flex: 1 }}>
              <Text variant="small" tone={cancelling ? "danger" : "muted"} numberOfLines={1}>
                {phase === "locked" ? "Recording. Press send when you are done." : cancelling ? "Let go to cancel" : "Slide left to cancel"}
              </Text>
            </View>
          </View>
        ) : (
          <>
            <IconButton label="Attach" variant="ghost" onPress={onAttach} disabled={disabled}>
              <Icon icon={Paperclip} />
            </IconButton>
            <View style={{ flex: 1 }}>
              <Input value={value} onChangeText={onChangeText} placeholder={placeholder} multiline maxLength={2000} accessibilityLabel="Message" editable={!disabled} style={{ minHeight: size.control }} />
            </View>
          </>
        )}
        {phase === "locked" ? (
          <IconButton label="Send voice note" variant="primary" onPress={() => { onRecordSend(); go("idle"); }}>
            <Icon icon={Send} tone="inverse" />
          </IconButton>
        ) : hasText && !recording ? (
          <IconButton label="Send" variant="primary" onPress={onSend} disabled={disabled || sending === true}>
            <Icon icon={Send} tone="inverse" />
          </IconButton>
        ) : (
          <View
            {...responder.panHandlers}
            accessible
            role="button"
            aria-label="Record a voice note. Hold to record, let go to send."
            accessibilityActions={[{ name: "activate", label: "Start a voice note" }]}
            onAccessibilityAction={() => {
              if (phaseRef.current !== "idle") return;
              go("locked");
              cb.current.onRecordStart();
            }}
            style={{
              width: size.control,
              height: size.control,
              alignItems: "center",
              justifyContent: "center",
              ...sticker(theme.name, { radius: "round", shadow: phase === "holding" ? "none" : "sm", fill: phase === "holding" ? "action" : "surface" }),
              ...(disabled ? { opacity: 0.5 } : null),
            }}
            pointerEvents={disabled ? "none" : "auto"}
          >
            <Icon icon={Mic} tone={phase === "holding" ? "inverse" : "default"} />
          </View>
        )}
      </View>
    </View>
  );
}
