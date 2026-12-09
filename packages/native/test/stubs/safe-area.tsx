// A phone has notches; jsdom does not. The stub reports fixed insets so the tests can check that components use them.
import { createContext, useContext, type ReactNode } from "react";

export const TEST_INSETS = { top: 24, bottom: 16, left: 0, right: 0 };
const Ctx = createContext(TEST_INSETS);

export function SafeAreaProvider({ children }: { children?: ReactNode }) {
  return <Ctx.Provider value={TEST_INSETS}>{children}</Ctx.Provider>;
}
export function useSafeAreaInsets() {
  return useContext(Ctx);
}
