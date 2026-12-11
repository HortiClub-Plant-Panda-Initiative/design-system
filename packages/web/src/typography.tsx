import type { ComponentPropsWithoutRef, ElementType } from "react";
import { cx } from "./cx.js";

export type TextVariant = "body" | "small" | "caption" | "label";
export type TextTone = "default" | "muted" | "danger";

export type TextProps<T extends ElementType = "p"> = {
  /** A step on the type scale. Default body. */
  variant?: TextVariant | undefined;
  tone?: TextTone | undefined;
  /** The HTML element. Default p. Use "span" inside a line of text. */
  as?: T;
} & Omit<ComponentPropsWithoutRef<T>, "as">;

/** Text in the type scale and the theme's text colours. Use it instead of a bare p or span with your own size. */
export function Text<T extends ElementType = "p">({ variant = "body", tone = "default", as, className, ...rest }: TextProps<T>) {
  const Tag: ElementType = as ?? "p";
  return <Tag {...rest} className={cx("np-text", `np-text--${variant}`, tone !== "default" && `np-text--${tone}`, className)} />;
}

export type HeadingLevel = 1 | 2 | 3 | 4;
export type HeadingLook = "display" | "h1" | "h2" | "h3";

export type HeadingProps = {
  /** The heading level screen readers announce. The look follows it unless `look` is set. */
  level?: HeadingLevel | undefined;
  /** A different size from the level, for example a level 2 that looks like a level 1. */
  look?: HeadingLook | undefined;
  /** Puts a short accent bar under the heading, for the title of a page or a home section. */
  accent?: boolean | undefined;
} & ComponentPropsWithoutRef<"h1">;

const lookFor = (level: HeadingLevel): HeadingLook => (level === 1 ? "h1" : level === 2 ? "h2" : "h3");

/** A heading in the display face. Level 1 is the page title: one per page. */
export function Heading({ level = 2, look, accent = false, className, ...rest }: HeadingProps) {
  const Tag = `h${level}` as ElementType;
  return <Tag {...rest} className={cx("np-heading", `np-heading--${look ?? lookFor(level)}`, accent && "np-heading--accent", className)} />;
}
