import { Leaf } from "lucide-react";
import { RadioGroup as RadixRadioGroup } from "radix-ui";
import { useState } from "react";
import { cx } from "./cx.js";

export interface RatingProps {
  /** 0 to 5, with decimals. */
  value: number;
  /** How many reviews, shown in brackets after the number. */
  count?: number | undefined;
  size?: "sm" | "md";
  className?: string | undefined;
}

const five = [0, 1, 2, 3, 4];

/** Five leaves filled to the rating, then the number and the count (decision 31C). The number is always shown. */
export function Rating({ value, count, size = "md", className }: RatingProps) {
  const v = Math.min(5, Math.max(0, value));
  const spoken = `Rated ${v.toFixed(1)} out of 5${count !== undefined ? `, ${count} ${count === 1 ? "review" : "reviews"}` : ""}`;
  return (
    <span role="img" aria-label={spoken} className={cx("np-rating", `np-rating--${size}`, className)}>
      <span className="np-rating__leaves" aria-hidden="true">
        {five.map((i) => {
          const fraction = Math.min(1, Math.max(0, v - i));
          return (
            <span key={i} className="np-rating__leaf">
              <Leaf className="np-rating__empty" />
              {fraction > 0 ? <Leaf className="np-rating__full" style={{ clipPath: `inset(0 ${(1 - fraction) * 100}% 0 0)` }} /> : null}
            </span>
          );
        })}
      </span>
      <span className="np-rating__number" aria-hidden="true">
        {v.toFixed(1)}
      </span>
      {count !== undefined ? (
        <span className="np-rating__count" aria-hidden="true">
          ({count})
        </span>
      ) : null}
    </span>
  );
}

export interface RatingInputProps {
  value?: number | undefined;
  defaultValue?: number | undefined;
  onValueChange?: ((value: number) => void) | undefined;
  /** Accessible name, for example "Your rating". */
  label: string;
  disabled?: boolean | undefined;
  className?: string | undefined;
}

/** Choose 1 to 5 leaves. Each leaf is a big tappable radio button, so the arrow keys work. */
export function RatingInput({ value, defaultValue, onValueChange, label, disabled, className }: RatingInputProps) {
  const [inner, setInner] = useState(defaultValue ?? 0);
  const current = value ?? inner;
  return (
    <RadixRadioGroup.Root
      aria-label={label}
      value={current ? String(current) : ""}
      {...(disabled ? { disabled } : {})}
      className={cx("np-rating-input", className)}
      onValueChange={(next) => {
        const n = Number(next);
        if (value === undefined) setInner(n);
        onValueChange?.(n);
      }}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <RadixRadioGroup.Item key={n} value={String(n)} aria-label={`${n} out of 5`} className="np-rating-input__item np-ring" data-filled={n <= current ? "" : undefined}>
          <Leaf aria-hidden="true" />
        </RadixRadioGroup.Item>
      ))}
    </RadixRadioGroup.Root>
  );
}
