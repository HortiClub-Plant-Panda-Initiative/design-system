import { tokens } from "@nurserypanda/tokens/native";
import { CircleAlert, CircleCheck, Info, X } from "lucide-react";
import { Toast as RadixToast } from "radix-ui";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { cx } from "./cx.js";

export interface ToastOptions {
  /** Short and in the same words as the button that caused it: "Added to cart", not "Success". */
  title: string;
  description?: string | undefined;
  tone?: "neutral" | "success" | "danger" | "info";
  /** For example Undo. Pressing it runs onClick and closes the toast (decision 22B). */
  action?: { label: string; onClick: () => void } | undefined;
  /** Milliseconds on screen. Longer by default when there is an action. */
  duration?: number | undefined;
}

interface Item extends ToastOptions {
  id: number;
  open: boolean;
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

const icons = {
  success: <CircleCheck aria-hidden="true" />,
  danger: <CircleAlert aria-hidden="true" />,
  info: <Info aria-hidden="true" />,
  neutral: null,
};

/** Put this once near the top of the app. Toasts appear at the bottom of the screen (decision 22B). */
export function ToastProvider({ children, label = "Notifications", closeLabel = "Dismiss" }: { children: ReactNode; label?: string; closeLabel?: string }) {
  const [items, setItems] = useState<Item[]>([]);
  const next = useRef(1);

  const remove = useCallback((id: number) => setItems((all) => all.filter((i) => i.id !== id)), []);
  // Timers that are still waiting are cleared when the provider goes away, so none fires after the page is gone.
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  useEffect(() => {
    const waiting = timers.current;
    return () => {
      waiting.forEach(clearTimeout);
      waiting.clear();
    };
  }, []);
  const dismiss = useCallback(
    (id: number) => {
      setItems((all) => all.map((i) => (i.id === id ? { ...i, open: false } : i)));
      const timer = setTimeout(() => {
        timers.current.delete(timer);
        remove(id);
      }, tokens.motion.duration.base);
      timers.current.add(timer);
    },
    [remove],
  );
  const toast = useCallback((options: ToastOptions) => {
    const id = next.current++;
    setItems((all) => [...all, { ...options, id, open: true }]);
    return id;
  }, []);
  const api = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={api}>
      <RadixToast.Provider swipeDirection="down" label={label}>
        {children}
        {items.map((t) => (
          <RadixToast.Root
            key={t.id}
            open={t.open}
            duration={t.duration ?? (t.action ? 8000 : 5000)}
            type={t.tone === "danger" ? "foreground" : "background"}
            onOpenChange={(open) => {
              if (!open) dismiss(t.id);
            }}
            className={cx("np-toast", `np-toast--${t.tone ?? "neutral"}`)}
          >
            {icons[t.tone ?? "neutral"]}
            <div className="np-toast__text">
              <RadixToast.Title className="np-toast__title">{t.title}</RadixToast.Title>
              {t.description ? <RadixToast.Description className="np-toast__description">{t.description}</RadixToast.Description> : null}
            </div>
            {t.action ? (
              <RadixToast.Action altText={t.action.label} className="np-toast__action np-ring" onClick={t.action.onClick}>
                {t.action.label}
              </RadixToast.Action>
            ) : null}
            <RadixToast.Close className="np-toast__close np-ring" aria-label={closeLabel}>
              <X aria-hidden="true" />
            </RadixToast.Close>
          </RadixToast.Root>
        ))}
        <RadixToast.Viewport className="np-toast-viewport" />
      </RadixToast.Provider>
    </ToastContext.Provider>
  );
}
