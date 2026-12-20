import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useColorScheme } from "react-native";
import { themes, type ThemeName } from "@nurserypanda/tokens/native";

export type ThemeMode = ThemeName | "system";

/** Where the person's choice is kept between launches. In an app, pass a small wrapper around expo-secure-store. */
export interface ThemeStorage {
  get: () => Promise<string | null>;
  set: (value: ThemeMode) => Promise<void>;
}

interface ThemeModeState {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
}

// Light first (decision 44B): without a provider the app is light.
const ThemeModeContext = createContext<ThemeModeState>({ mode: "light", setMode: () => {} });

const isMode = (value: string | null): value is ThemeMode => value === "light" || value === "dark" || value === "system";

export interface NpThemeProviderProps {
  /** Fixes the mode. Leave it out to let the person choose with ThemeModePicker; the choice is kept in `storage`. */
  mode?: ThemeMode | undefined;
  /** What a first launch shows. Default light, whatever the phone is set to. */
  defaultMode?: ThemeMode | undefined;
  /** Keeps the person's choice between launches. */
  storage?: ThemeStorage | undefined;
  children: ReactNode;
}

export function NpThemeProvider({ mode: fixed, defaultMode = "light", storage, children }: NpThemeProviderProps) {
  const [chosen, setChosen] = useState<ThemeMode>(defaultMode);
  useEffect(() => {
    if (fixed || !storage) return;
    let live = true;
    void storage.get().then((saved) => {
      if (live && isMode(saved)) setChosen(saved);
    });
    return () => {
      live = false;
    };
  }, [fixed, storage]);
  const setMode = useCallback(
    (next: ThemeMode) => {
      setChosen(next);
      void storage?.set(next);
    },
    [storage],
  );
  const value = useMemo<ThemeModeState>(() => ({ mode: fixed ?? chosen, setMode }), [fixed, chosen, setMode]);
  return <ThemeModeContext.Provider value={value}>{children}</ThemeModeContext.Provider>;
}

/** The person's appearance choice and a way to change it. */
export function useThemeMode(): ThemeModeState {
  return useContext(ThemeModeContext);
}

/** The active theme: its name, colours and shadows. */
export function useNpTheme() {
  const { mode } = useContext(ThemeModeContext);
  const scheme = useColorScheme();
  const name: ThemeName = mode === "system" ? (scheme === "dark" ? "dark" : "light") : mode;
  return { name, ...themes[name] };
}
