import { ArrowLeft } from "lucide-react";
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

export type BackLinkProps = ComponentPropsWithRef<"a"> & {
  /** Render the child element (for example a router link) with the back link's look. */
  asChild?: boolean | undefined;
};

/**
 * The "back to the list" link at the top of a sub-page. Every page that is opened from another page has one,
 * so nobody has to go through the menu again. The target is at least 44 px tall.
 */
export function BackLink({ asChild, className, children, ...rest }: BackLinkProps) {
  const Comp = asChild ? Slot.Root : "a";
  return (
    <Comp className={cx("np-back-link", "np-ring", className)} {...rest}>
      {asChild ? (
        children
      ) : (
        <>
          <ArrowLeft aria-hidden="true" />
          {children}
        </>
      )}
    </Comp>
  );
}
