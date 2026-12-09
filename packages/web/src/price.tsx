import { formatPrice } from "@horticlub-plant-panda-initiative/tokens/format";
import { cx } from "./cx.js";

/** Whole-number discount, for example 20 for 20% off. 0 when there is no discount. */
export function discountPercent(original: number | undefined, amount: number): number {
  if (!original || original <= amount) return 0;
  return Math.round(((original - amount) / original) * 100);
}

export interface PriceProps {
  amount: number;
  /** The price before the discount. Shown struck through. */
  original?: number | undefined;
  size?: "default" | "large";
  className?: string | undefined;
}

/** "PKR 1,200" (decision 13C), with the old price struck through when there is a discount. */
export function Price({ amount, original, size = "default", className }: PriceProps) {
  const was = original !== undefined && original > amount;
  return (
    <span className={cx("np-price", size === "large" && "np-price--large", className)}>
      <span className="np-price__now">{formatPrice(amount)}</span>
      {was ? (
        <s className="np-price__was">
          <span className="np-sr-only">Was </span>
          {formatPrice(original)}
        </s>
      ) : null}
    </span>
  );
}
