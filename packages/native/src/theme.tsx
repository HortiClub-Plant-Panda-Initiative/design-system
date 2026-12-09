import { createContext, useContext, type ReactNode } from "react";
import { useColorScheme } from "react-native";
import { themes, type ThemeName } from "@horticlub-plant-panda-initiative/tokens/native";

export type ThemeMode = ThemeName | "system";

// Light first (decision 44B): without a provider the app is light.
const ThemeModeContext = createContext<ThemeMode>("light");

export function NpThemeProvider({ mode = "light", children }: { mode?: ThemeMode; children: ReactNode }) {
  return <ThemeModeContext.Provider value={mode}>{children}</ThemeModeContext.Provider>;
}

/** The active theme: its name, colours and shadows. */
export function useNpTheme() {
  const mode = useContext(ThemeModeContext);
  const scheme = useColorScheme();
  const name: ThemeName = mode === "system" ? (scheme === "dark" ? "dark" : "light") : mode;
  return { name, ...themes[name] };
}
