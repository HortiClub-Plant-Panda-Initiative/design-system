import type { ComponentPropsWithoutRef, ElementType } from "react";
import { cx } from "./cx.js";

export type LogoProps<T extends ElementType = "a"> = {
  /** The element or router link that does the navigating. Default a. Pass your router's Link so the page does not reload. */
  as?: T;
  /** What screen readers announce. */
  label?: string | undefined;
  /** Where the logo drawings are served from. Default "/logo". Copy them from node_modules/@nurserypanda/web/dist/logo. */
  base?: string | undefined;
} & Omit<ComponentPropsWithoutRef<T>, "as">;

/**
 * The Nursery Panda logo as a link to the home page. This is the locked logo (9 Dec 2026): the two-leaf seal, the name in
 * the heritage swash with a sprout growing from the last letter, and "by HortiClub". Below 1024 px the seal alone stands in,
 * so the city and the cart fit in the first row. Both drawings come in light and dark, and the page theme shows one.
 */
export function Logo<T extends ElementType = "a">({ as, label = "Nursery Panda, home", base = "/logo", className, ...rest }: LogoProps<T>) {
  const Tag: ElementType = as ?? "a";
  const dir = base.replace(/\/$/, "");
  return (
    <Tag {...rest} aria-label={label} className={cx("np-logo", "np-ring", className)}>
      <span className="np-logo__lockup" aria-hidden="true">
        <img className="np-logo__img np-logo__img--light" src={`${dir}/lockup-heritage-light.svg`} alt="" width={865} height={158} loading="lazy" decoding="async" />
        <img className="np-logo__img np-logo__img--dark" src={`${dir}/lockup-heritage-dark.svg`} alt="" width={865} height={158} loading="lazy" decoding="async" />
      </span>
      <span className="np-logo__emblem" aria-hidden="true">
        <img className="np-logo__img np-logo__img--light" src={`${dir}/emblem-small-light.svg`} alt="" width={240} height={240} loading="lazy" decoding="async" />
        <img className="np-logo__img np-logo__img--dark" src={`${dir}/emblem-small-dark.svg`} alt="" width={240} height={240} loading="lazy" decoding="async" />
      </span>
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
