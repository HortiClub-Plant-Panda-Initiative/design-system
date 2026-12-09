import { Separator as RadixSeparator } from "radix-ui";
import { cx } from "./cx.js";

export interface DividerProps {
  orientation?: "horizontal" | "vertical";
  /** Short word in the middle, such as "or". */
  label?: string | undefined;
  /** Pass true when the line is only decoration. Hides it from screen readers. */
  decorative?: boolean | undefined;
  className?: string | undefined;
}

/** A 2 px line that separates groups. */
export function Divider({ orientation = "horizontal", label, decorative = false, className }: DividerProps) {
  if (label && orientation === "horizontal") {
    return (
      <div role="separator" aria-orientation="horizontal" aria-label={label} className={cx("np-divider", "np-divider--label", className)}>
        <span aria-hidden="true">{label}</span>
      </div>
    );
  }
  return <RadixSeparator.Root orientation={orientation} decorative={decorative} className={cx("np-divider", `np-divider--${orientation}`, className)} />;
}
