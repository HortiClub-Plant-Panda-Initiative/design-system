// A browser has no notch, so the demo reports zero insets. On a phone the real react-native-safe-area-context reports the real ones.
import type { ReactNode } from "react";

const NONE = { top: 0, bottom: 0, left: 0, right: 0 };

export function SafeAreaProvider({ children }: { children?: ReactNode }) {
  return <>{children}</>;
}
export function useSafeAreaInsets() {
  return NONE;
}
