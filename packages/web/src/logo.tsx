import type { ComponentPropsWithoutRef, ElementType } from "react";
import { cx } from "./cx.js";
import { Mascot } from "./feedback.js";

export type LogoProps<T extends ElementType = "a"> = {
  /** The element or router link that does the navigating. Default a. Pass your router's Link so the page does not reload. */
  as?: T;
  /** What screen readers announce. */
  label?: string | undefined;
  /** Where the mascot SVG files are served from, for the phone version. Default "/mascot". */
  mascotBase?: string | undefined;
} & Omit<ComponentPropsWithoutRef<T>, "as">;

/**
 * The Nursery Panda logo as a link to the home page. The logo drawing is still open (Phase 2), so for now it is the
 * name in the display face on wide screens and the panda from the mascot set below 768 px, where the name would
 * leave no room for the city and the cart. When the logo is chosen it changes here once and every app gets it with a version bump.
 */
export function Logo<T extends ElementType = "a">({ as, label = "Nursery Panda, home", mascotBase, className, ...rest }: LogoProps<T>) {
  const Tag: ElementType = as ?? "a";
  return (
    <Tag {...rest} aria-label={label} className={cx("np-logo", "np-ring", className)}>
      <span className="np-logo__word" aria-hidden="true">
        Nursery <span className="np-logo__accent">Panda</span>
      </span>
      <Mascot pose="happy" base={mascotBase} className="np-logo__mark" />
    </Tag>
  );
}

export interface SkipLinkProps {
  /** The id of the main content, with the hash: "#main". */
  href?: string | undefined;
  children?: string | undefined;
}

/** The first thing a keyboard user can reach: jumps past the header to the page content. Hidden until it has focus. */
export function SkipLink({ href = "#main", children = "Skip to content" }: SkipLinkProps) {
  return (
    <a className="np-skip-link np-ring" href={href}>
      {children}
    </a>
  );
}
