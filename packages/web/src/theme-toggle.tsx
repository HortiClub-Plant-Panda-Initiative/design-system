import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { IconButton } from "./button.js";

/** The key the chosen theme is kept under in localStorage. */
export const THEME_STORAGE_KEY = "np-theme";

/**
 * Put this in an inline script in the page head so the page has its theme before it paints: the saved choice,
 * otherwise the phone or computer's own light or dark setting.
 */
export const themeInitScript = `(function(){try{var s=localStorage.getItem("${THEME_STORAGE_KEY}");var t=s==="light"||s==="dark"?s:(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

export interface ThemeToggleProps {
  toDarkLabel?: string | undefined;
  toLightLabel?: string | undefined;
}

/** One key that switches between light and dark and remembers the choice. Needs themeInitScript in the page head. */
export function ThemeToggle({ toDarkLabel = "Switch to dark mode", toLightLabel = "Switch to light mode" }: ThemeToggleProps) {
  // Unknown until the browser reads the page, so the first render matches the server's.
  const [theme, setTheme] = useState<"light" | "dark" | null>(null);
  useEffect(() => {
    setTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");
  }, []);
  const dark = theme === "dark";
  return (
    <IconButton
      label={dark ? toLightLabel : toDarkLabel}
      onClick={() => {
        const next = dark ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        try {
          localStorage.setItem(THEME_STORAGE_KEY, next);
        } catch {
          // Private browsing can refuse storage; the switch still works for this visit.
        }
        setTheme(next);
      }}
    >
      {dark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </IconButton>
  );
}
