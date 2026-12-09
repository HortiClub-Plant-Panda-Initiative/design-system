import { ChevronDown, X, type LucideIcon } from "lucide-react-native";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AccessibilityInfo, Animated, Easing, Modal, PanResponder, Platform, Pressable, ScrollView, View, useWindowDimensions } from "react-native";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { tokens } from "@horticlub-plant-panda-initiative/tokens/native";
import { Button } from "./button.js";
import { IconButton } from "./controls.js";
import { border, motion, radius, size, space, statusColors, sticker, themes, type StatusTone } from "./core.js";
import { useHaptics } from "./haptics.js";
import { Icon } from "./icon.js";
import { PressableScale } from "./press.js";
import { useReducedMotion } from "./reduced-motion.js";
import { Text } from "./text.js";
import { useNpTheme } from "./theme.js";

/** On a phone the panel itself is the dialog. On the web, react-native-web already makes the Modal the dialog, so the panel stays plain and the Modal gets the name. */
function dialogProps(role: "dialog" | "alertdialog", title: string) {
  return Platform.OS === "web" ? {} : { role, "aria-modal": true, "aria-label": title, accessibilityViewIsModal: true };
}

/* ---------------------------------------------------------------- Sheet (bottom sheet) */

export interface SheetProps {
  open: boolean;
  onClose: () => void;
  /** The heading. Also the sheet's name for screen readers. */
  title: string;
  children: ReactNode;
  /** The words on the close key. */
  closeLabel?: string | undefined;
}

const DISMISS_DISTANCE = size.row + size.control;

/** A sheet that rises from the bottom (decisions 23A, 24A). Drag the handle down, press the close key, tap outside, or use the back gesture to close. */
export function Sheet({ open, onClose, title, children, closeLabel = "Close" }: SheetProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const reduced = useReducedMotion();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [mounted, setMounted] = useState(open);
  const y = useRef(new Animated.Value(height)).current;
  const scrim = useRef(new Animated.Value(0)).current;
  const native = Platform.OS !== "web";
  const ms = reduced ? 0 : motion.duration.base;

  useEffect(() => {
    if (open) {
      setMounted(true);
      Animated.parallel([
        Animated.timing(y, { toValue: 0, duration: ms, easing: Easing.bezier(...motion.ease.standard), useNativeDriver: native }),
        Animated.timing(scrim, { toValue: 1, duration: ms, useNativeDriver: native }),
      ]).start();
    } else if (mounted) {
      Animated.parallel([
        Animated.timing(y, { toValue: height, duration: ms, easing: Easing.bezier(...motion.ease.standard), useNativeDriver: native }),
        Animated.timing(scrim, { toValue: 0, duration: ms, useNativeDriver: native }),
      ]).start(() => setMounted(false));
    }
  }, [open, mounted, height, ms, native, y, scrim]);

  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => g.dy > space["1"],
        onPanResponderMove: (_, g) => y.setValue(Math.max(0, g.dy)),
        onPanResponderRelease: (_, g) => {
          if (g.dy > DISMISS_DISTANCE || g.vy > 0.6) onClose();
          else Animated.timing(y, { toValue: 0, duration: ms, useNativeDriver: native }).start();
        },
      }),
    [ms, native, onClose, y],
  );

  if (!mounted) return null;
  return (
    <Modal transparent visible animationType="none" onRequestClose={onClose} statusBarTranslucent aria-label={title}>
      <SafeAreaProvider>
        <View style={{ flex: 1, justifyContent: "flex-end" }}>
          <Animated.View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: c.scrim, opacity: scrim }}>
            <Pressable accessible={false} importantForAccessibility="no" onPress={onClose} style={{ flex: 1 }} />
          </Animated.View>
          <Animated.View
            {...dialogProps("dialog", title)}
            style={{
              maxHeight: "90%",
              transform: [{ translateY: y }],
              ...sticker(theme.name, { radius: "sheet", shadow: "none" }),
              borderBottomLeftRadius: 0,
              borderBottomRightRadius: 0,
              borderBottomWidth: 0,
              paddingBottom: insets.bottom + space["4"],
            }}
          >
            <View {...pan.panHandlers} style={{ alignItems: "center", paddingTop: space["3"], paddingBottom: space["2"] }}>
              <View style={{ width: size.control, height: space["1"], borderRadius: radius.round, backgroundColor: c.lineStrong }} />
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space["3"], paddingHorizontal: space["4"], paddingBottom: space["3"] }}>
              <Text variant="h3" role="heading" aria-level={2} style={{ flex: 1 }}>
                {title}
              </Text>
              <IconButton label={closeLabel} variant="ghost" onPress={onClose}>
                <Icon icon={X} />
              </IconButton>
            </View>
            <ScrollView contentContainerStyle={{ paddingHorizontal: space["4"], gap: space["4"] }} keyboardShouldPersistTaps="handled">
              {children}
            </ScrollView>
          </Animated.View>
        </View>
      </SafeAreaProvider>
    </Modal>
  );
}

/* ---------------------------------------------------------------- Dialog */

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string | undefined;
  /** The buttons, usually a primary and a secondary Button. */
  actions: ReactNode;
  children?: ReactNode;
}

/** A short question that needs an answer before going on (decision 23A). It stays in the middle of the screen. */
export function Dialog({ open, onClose, title, description, actions, children }: DialogProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  return (
    <Modal transparent visible={open} animationType={Platform.OS === "web" ? "none" : "fade"} onRequestClose={onClose} statusBarTranslucent aria-label={title}>
      <SafeAreaProvider>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: space["4"], backgroundColor: c.scrim }}>
          <View
            {...dialogProps("alertdialog", title)}
            style={{ alignSelf: "stretch", maxWidth: tokens.layout.dialogMax, padding: space["5"], gap: space["3"], ...sticker(theme.name, { radius: "card", shadow: "lg" }) }}
          >
            <Text variant="h3" role="heading" aria-level={2}>
              {title}
            </Text>
            {description ? <Text tone="muted">{description}</Text> : null}
            {children}
            <View style={{ gap: space["2"], marginTop: space["2"] }}>{actions}</View>
          </View>
        </View>
      </SafeAreaProvider>
    </Modal>
  );
}

/* ---------------------------------------------------------------- ActionSheet (menu) */

export interface ActionSheetAction {
  label: string;
  icon?: LucideIcon | undefined;
  /** Red text, for an action that removes something. */
  destructive?: boolean | undefined;
  onPress: () => void;
}

export interface ActionSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  actions: ActionSheetAction[];
}

/** The phone version of a menu (decision 20B): a list of actions in a bottom sheet. Choosing one closes the sheet first. */
export function ActionSheet({ open, onClose, title, actions }: ActionSheetProps) {
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <View role="menu" style={{ gap: space["1"] }}>
        {actions.map((a) => (
          <PressableScale
            key={a.label}
            scale="default"
            role="menuitem"
            onPress={() => {
              onClose();
              a.onPress();
            }}
            style={{ flexDirection: "row", alignItems: "center", gap: space["3"], minHeight: size.row, paddingHorizontal: space["2"] }}
          >
            {a.icon ? <Icon icon={a.icon} tone={a.destructive ? "danger" : "default"} /> : null}
            <Text variant="label" tone={a.destructive ? "danger" : "default"}>
              {a.label}
            </Text>
          </PressableScale>
        ))}
      </View>
    </Sheet>
  );
}

/* ---------------------------------------------------------------- Toast */

export interface ToastOptions {
  title: string;
  description?: string | undefined;
  tone?: StatusTone | undefined;
  /** For example Undo. Pressing it also closes the toast. */
  action?: { label: string; onPress: () => void } | undefined;
  /** Milliseconds on screen. Default 4000, or 8000 with an action. */
  duration?: number | undefined;
}

interface ToastItem extends ToastOptions {
  id: number;
}

interface ToastApi {
  toast: (options: ToastOptions) => number;
  dismiss: (id: number) => void;
}
const ToastContext = createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast needs a ToastProvider above it.");
  return ctx;
}

const TOAST_MS = 4000;
const TOAST_ACTION_MS = 8000;

export interface ToastProviderProps {
  children: ReactNode;
  /** Space to keep clear at the bottom, for example the height of the tab bar. */
  bottomOffset?: number | undefined;
}

/** Short messages in the same words as the button that caused them (decision 24A). Screen readers hear them without losing their place. */
export function ToastProvider({ children, bottomOffset = 0 }: ToastProviderProps) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const counter = useRef(0);
  const haptics = useHaptics();
  const insets = useSafeAreaInsets();
  const dismiss = useCallback((id: number) => setItems((all) => all.filter((t) => t.id !== id)), []);
  const toast = useCallback(
    (options: ToastOptions) => {
      const id = ++counter.current;
      setItems((all) => [...all.slice(-2), { ...options, id }]);
      void AccessibilityInfo.announceForAccessibility?.(options.description ? `${options.title}. ${options.description}` : options.title);
      if (options.tone === "success") haptics.success();
      if (options.tone === "danger" || options.tone === "warning") haptics.warning();
      setTimeout(() => dismiss(id), options.duration ?? (options.action ? TOAST_ACTION_MS : TOAST_MS));
      return id;
    },
    [dismiss, haptics],
  );
  const api = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);
  return (
    <ToastContext.Provider value={api}>
      {children}
      <View pointerEvents="box-none" style={{ position: "absolute", left: 0, right: 0, bottom: 0, alignItems: "center", gap: space["2"], padding: space["4"], paddingBottom: insets.bottom + bottomOffset + space["4"] }}>
        {items.map((t) => (
          <ToastView key={t.id} item={t} onClose={() => dismiss(t.id)} />
        ))}
      </View>
    </ToastContext.Provider>
  );
}

function ToastView({ item, onClose }: { item: ToastItem; onClose: () => void }) {
  const theme = useNpTheme();
  const { strong } = statusColors(theme.name, item.tone ?? "neutral");
  return (
    <View
      role={item.tone === "danger" ? "alert" : "status"}
      aria-live={item.tone === "danger" ? "assertive" : "polite"}
      style={{ alignSelf: "stretch", maxWidth: tokens.layout.toastMax, flexDirection: "row", alignItems: "center", gap: space["3"], padding: space["3"], paddingLeft: space["4"], ...sticker(theme.name, { radius: "control", shadow: "md" }), borderLeftColor: item.tone ? strong : themes[theme.name].colors.border }}
    >
      <View style={{ flex: 1 }}>
        <Text variant="label">{item.title}</Text>
        {item.description ? <Text variant="small" tone="muted">{item.description}</Text> : null}
      </View>
      {item.action ? (
        <Button
          variant="secondary"
          onPress={() => {
            item.action?.onPress();
            onClose();
          }}
        >
          {item.action.label}
        </Button>
      ) : null}
    </View>
  );
}

/* ---------------------------------------------------------------- Tabs */

export interface TabItem {
  value: string;
  label: string;
  /** A count after the label, for example open orders. */
  count?: number | undefined;
}

export interface TabsProps {
  items: TabItem[];
  value: string;
  onValueChange: (value: string) => void;
  /** Names the tab bar for screen readers. */
  label: string;
}

/** Switch between views of the same thing. The chosen tab has a thick underline and darker text, not colour alone. */
export function Tabs({ items, value, onValueChange, label }: TabsProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const haptics = useHaptics();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} role="tablist" aria-label={label} contentContainerStyle={{ gap: space["4"] }} style={{ borderBottomWidth: border.divider, borderBottomColor: c.line, flexGrow: 0 }}>
      {items.map((t) => {
        const selected = t.value === value;
        return (
          <PressableScale
            key={t.value}
            scale="none"
            role="tab"
            aria-selected={selected}
            onPress={() => {
              if (!selected) haptics.tap();
              onValueChange(t.value);
            }}
            style={{ minHeight: size.control, justifyContent: "center", borderBottomWidth: border.ring, borderBottomColor: selected ? c.action : "transparent", marginBottom: -border.divider }}
          >
            <Text variant="label" tone={selected ? "default" : "muted"}>
              {t.count !== undefined ? `${t.label} ${t.count}` : t.label}
            </Text>
          </PressableScale>
        );
      })}
    </ScrollView>
  );
}

/* ---------------------------------------------------------------- Accordion */

export interface AccordionItem {
  value: string;
  title: string;
  content: ReactNode;
}

export interface AccordionProps {
  items: AccordionItem[];
  /** The values that start open. */
  defaultOpen?: string[] | undefined;
  /** Allow several open at once. Default one at a time. */
  multiple?: boolean | undefined;
}

/** Questions that open to show the answer. The title is a heading and a button; the chevron turns when open. */
export function Accordion({ items, defaultOpen = [], multiple = false }: AccordionProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const [open, setOpen] = useState<string[]>(defaultOpen);
  const toggle = (v: string) => setOpen((o) => (o.includes(v) ? o.filter((x) => x !== v) : multiple ? [...o, v] : [v]));
  return (
    <View>
      {items.map((it, i) => {
        const isOpen = open.includes(it.value);
        return (
          <View key={it.value} style={{ borderTopWidth: i === 0 ? 0 : border.divider, borderTopColor: c.line }}>
            <PressableScale scale="none" role="button" aria-expanded={isOpen} onPress={() => toggle(it.value)} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space["3"], minHeight: size.row }}>
              <Text variant="label" role="heading" aria-level={3} style={{ flex: 1 }}>
                {it.title}
              </Text>
              <View style={{ transform: [{ rotate: isOpen ? "180deg" : "0deg" }] }}>
                <Icon icon={ChevronDown} />
              </View>
            </PressableScale>
            {isOpen ? <View style={{ paddingBottom: space["4"] }}>{it.content}</View> : null}
          </View>
        );
      })}
    </View>
  );
}
