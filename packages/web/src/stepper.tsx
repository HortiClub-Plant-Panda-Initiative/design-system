import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { cx } from "./cx.js";

export interface QuantityStepperProps {
  value?: number | undefined;
  defaultValue?: number | undefined;
  onValueChange?: ((value: number) => void) | undefined;
  min?: number | undefined;
  max?: number | undefined;
  /** Accessible name for the group, for example the plant it belongs to. */
  label?: string | undefined;
  className?: string | undefined;
}

/** Minus, number, plus in one sticker box (cart rows and plant pages). */
export function QuantityStepper({ value, defaultValue = 1, onValueChange, min = 1, max = 99, label = "Quantity", className }: QuantityStepperProps) {
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  const set = (n: number) => {
    const next = Math.min(max, Math.max(min, n));
    if (value === undefined) setInner(next);
    if (next !== current) onValueChange?.(next);
  };
  return (
    <div role="group" aria-label={label} className={cx("np-stepper", className)}>
      <button type="button" className="np-stepper__button np-ring" aria-label={`Decrease ${label.toLowerCase()}`} disabled={current <= min} onClick={() => set(current - 1)}>
        <Minus aria-hidden="true" />
      </button>
      <span className="np-stepper__value" role="status" aria-live="polite">
        {current}
      </span>
      <button type="button" className="np-stepper__button np-ring" aria-label={`Increase ${label.toLowerCase()}`} disabled={current >= max} onClick={() => set(current + 1)}>
        <Plus aria-hidden="true" />
      </button>
    </div>
  );
}
