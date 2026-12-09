import { useEffect, useState } from "react";
import { AccessibilityInfo } from "react-native";

/** True when the phone asks for reduced motion. Components then skip travel and overshoot. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let alive = true;
    void AccessibilityInfo.isReduceMotionEnabled?.()?.then((v) => alive && setReduced(v));
    const sub = AccessibilityInfo.addEventListener?.("reduceMotionChanged", (v) => alive && setReduced(v));
    return () => {
      alive = false;
      sub?.remove?.();
    };
  }, []);
  return reduced;
}
