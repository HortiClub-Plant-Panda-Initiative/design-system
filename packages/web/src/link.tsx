import { Slot } from "radix-ui";
import type { ComponentPropsWithRef } from "react";
import { cx } from "./cx.js";

export function linkClassName(className?: string): string {
  return cx("np-link", "np-ring", className);
}

export type LinkProps = ComponentPropsWithRef<"a"> & {
  /** Render the child element (for example a router link) with the link's look. */
  asChild?: boolean | undefined;
};

/** Text link. Underlined, always. Keyboard focus shows the ring (decision 17B). */
export function Link({ asChild, className, ...rest }: LinkProps) {
  const Comp = asChild ? Slot.Root : "a";
  return <Comp className={linkClassName(className)} {...rest} />;
}
