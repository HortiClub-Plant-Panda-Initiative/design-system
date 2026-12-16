import { cx } from "./cx.js";
import { Select, type SelectOption } from "./select.js";

export type DurationParts = "hours-minutes" | "minutes-seconds" | "days";

export interface DurationFieldProps {
  /** The length in whole seconds. */
  value: number;
  /** Called with the new length in whole seconds. */
  onValueChange: (seconds: number) => void;
  /** Which pickers to show. Hours and minutes, minutes and seconds, or whole days. */
  parts?: DurationParts | undefined;
  /** The largest first picker value: hours, minutes or days. Defaults to 24 hours, 60 minutes or 30 days. */
  max?: number | undefined;
  /** Steps of the second picker: minutes (default 5) or seconds (default 15). Ignored for days. */
  step?: number | undefined;
  disabled?: boolean | undefined;
  invalid?: boolean | undefined;
  /** Names the pair for screen readers, for example "Offer time". */
  "aria-label": string;
  id?: string | undefined;
  className?: string | undefined;
}

const SECONDS = { day: 86400, hour: 3600, minute: 60 } as const;

const plural = (n: number, one: string): string => (n === 1 ? `1 ${one}` : `${n} ${one}s`);

function range(count: number, step: number, unit: string): SelectOption[] {
  return Array.from({ length: count }, (_, i) => ({ value: String(i * step), label: plural(i * step, unit) }));
}

/** Plain words for a length, for example "1 hour 30 minutes". Used by the pickers and by apps that show the value. */
export function durationWords(seconds: number, parts: DurationParts = "hours-minutes"): string {
  const safe = Math.max(0, Math.round(seconds));
  if (parts === "days") return plural(Math.floor(safe / SECONDS.day), "day");
  const [bigSize, bigName, smallSize, smallName] =
    parts === "hours-minutes" ? [SECONDS.hour, "hour", SECONDS.minute, "minute"] : [SECONDS.minute, "minute", 1, "second"];
  const big = Math.floor(safe / bigSize);
  const small = Math.floor((safe % bigSize) / smallSize);
  const words = [big ? plural(big, bigName) : "", small ? plural(small, smallName) : ""].filter(Boolean);
  return words.join(" ") || plural(0, small === 0 && parts === "hours-minutes" ? "minute" : smallName);
}

/**
 * A length of time picked from dropdowns, never typed into a number box.
 * The value is always whole seconds, so each app converts once at its edge.
 */
export function DurationField({ value, onValueChange, parts = "hours-minutes", max, step, disabled, invalid, id, className, ...aria }: DurationFieldProps) {
  const safe = Math.max(0, Math.round(value));
  const label = aria["aria-label"];

  if (parts === "days") {
    const top = max ?? 30;
    const days = Math.min(top, Math.floor(safe / SECONDS.day));
    return (
      <div className={cx("np-duration", "np-duration--single", className)}>
        <Select
          id={id}
          aria-label={label}
          options={range(top + 1, 1, "day")}
          value={String(days)}
          onValueChange={(v) => onValueChange(Number(v) * SECONDS.day)}
          disabled={disabled}
          invalid={invalid}
        />
      </div>
    );
  }

  const bigSize = parts === "hours-minutes" ? SECONDS.hour : SECONDS.minute;
  const smallSize = parts === "hours-minutes" ? SECONDS.minute : 1;
  const smallStep = step ?? (parts === "hours-minutes" ? 5 : 15);
  const top = max ?? (parts === "hours-minutes" ? 24 : 60);
  const bigName = parts === "hours-minutes" ? "hour" : "minute";
  const smallName = parts === "hours-minutes" ? "minute" : "second";
  const per = Math.floor(bigSize / smallSize);

  const big = Math.min(top, Math.floor(safe / bigSize));
  const rawSmall = Math.floor((safe % bigSize) / smallSize);
  // A stored value off the step still shows its own entry, so the picker never lies about it.
  const smallOptions = range(Math.ceil(per / smallStep), smallStep, smallName);
  if (!smallOptions.some((o) => o.value === String(rawSmall))) {
    smallOptions.push({ value: String(rawSmall), label: plural(rawSmall, smallName) });
    smallOptions.sort((a, b) => Number(a.value) - Number(b.value));
  }
  const join = (b: number, s: number): number => b * bigSize + s * smallSize;

  return (
    <div className={cx("np-duration", className)} role="group" aria-label={label}>
      <Select
        id={id}
        aria-label={`${label}, ${bigName}s`}
        options={range(top + 1, 1, bigName)}
        value={String(big)}
        onValueChange={(v) => onValueChange(join(Number(v), rawSmall))}
        disabled={disabled}
        invalid={invalid}
      />
      <Select
        aria-label={`${label}, ${smallName}s`}
        options={smallOptions}
        value={String(rawSmall)}
        onValueChange={(v) => onValueChange(join(big, Number(v)))}
        disabled={disabled}
        invalid={invalid}
      />
    </div>
  );
}
