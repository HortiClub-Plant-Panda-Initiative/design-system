import { createContext, useContext, type ReactNode } from "react";

/** The three feelings the design uses (decision 3B): a tap for choices, success and warning for results. */
export interface HapticsAdapter {
  tap(): void;
  success(): void;
  warning(): void;
}

const silent: HapticsAdapter = { tap() {}, success() {}, warning() {} };
const HapticsContext = createContext<HapticsAdapter>(silent);

/** Turns on haptics. The app passes expoHaptics(Haptics) from expo-haptics. Without a provider nothing vibrates. */
export function HapticsProvider({ adapter, children }: { adapter: HapticsAdapter; children: ReactNode }) {
  return <HapticsContext.Provider value={adapter}>{children}</HapticsContext.Provider>;
}

export function useHaptics(): HapticsAdapter {
  return useContext(HapticsContext);
}

/** The slice of expo-haptics that expoHaptics uses, so this package needs no dependency on it. */
export interface ExpoHapticsModule {
  impactAsync(style: unknown): Promise<void>;
  notificationAsync(type: unknown): Promise<void>;
  ImpactFeedbackStyle: { Light: unknown };
  NotificationFeedbackType: { Success: unknown; Warning: unknown };
}

/** expoHaptics(Haptics): a light tap, and the system's success and warning patterns. */
export function expoHaptics(h: ExpoHapticsModule): HapticsAdapter {
  return {
    tap: () => void h.impactAsync(h.ImpactFeedbackStyle.Light),
    success: () => void h.notificationAsync(h.NotificationFeedbackType.Success),
    warning: () => void h.notificationAsync(h.NotificationFeedbackType.Warning),
  };
}
