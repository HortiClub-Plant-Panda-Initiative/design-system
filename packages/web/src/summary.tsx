import { useId, type ReactNode } from "react";
import { cx } from "./cx.js";

export interface SummaryRow {
  label: string;
  /** An amount, usually a Price, or a short note such as "Choose an address". */
  value: ReactNode;
  /** A saving, such as a coupon, is written in the success colour. */
  tone?: "default" | "saving" | undefined;
}

export interface OrderSummaryProps {
  /** Default "Order summary". */
  title?: string | undefined;
  headingLevel?: 2 | 3 | undefined;
  rows: SummaryRow[];
  total: { label?: string | undefined; value: ReactNode };
  /** What goes under the total: the main button and a line of fine print. */
  children?: ReactNode;
  className?: string | undefined;
}

/** The sums of an order: lines such as subtotal, saving and delivery, then the total, then the button that moves on. Used on the cart, at checkout and on the order page. */
export function OrderSummary({ title = "Order summary", headingLevel = 2, rows, total, children, className }: OrderSummaryProps) {
  const id = useId();
  const Heading = headingLevel === 3 ? "h3" : "h2";
  return (
    <section className={cx("np-summary", className)} aria-labelledby={id}>
      <Heading id={id} className="np-summary__title">
        {title}
      </Heading>
      <dl className="np-summary__rows">
        {rows.map((row) => (
          <div key={row.label} className={cx("np-summary__row", row.tone === "saving" && "np-summary__row--saving")}>
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
      <dl className="np-summary__total">
        <div className="np-summary__row np-summary__row--total">
          <dt>{total.label ?? "Total"}</dt>
          <dd>{total.value}</dd>
        </div>
      </dl>
      {children ? <div className="np-summary__foot">{children}</div> : null}
    </section>
  );
}
