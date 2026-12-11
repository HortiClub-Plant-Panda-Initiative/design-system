import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";
import { cx } from "./cx.js";
import { Heading, Text, type HeadingLevel } from "./typography.js";

/**
 * The background of a band across the page.
 * forest: deep green, always with the dark colour roles. sprout: bright lime, always with the light roles. mist: a soft mint gradient, also with the light roles.
 * tint: a lime wash. cream: a slightly darker page colour. The last two follow the page's theme.
 */
export type BandTone = "forest" | "sprout" | "mist" | "tint" | "cream";

export type BandProps<T extends ElementType = "section"> = {
  tone?: BandTone | undefined;
  /** The element. Default section. Give a section an aria-label or aria-labelledby so it is a landmark. */
  as?: T;
} & Omit<ComponentPropsWithoutRef<T>, "as">;

/**
 * A full-width stripe of colour that breaks a long page into parts. Put a Container inside it for the content.
 * Text, cards and buttons inside a forest or sprout band take the colour roles of that band, so they stay readable
 * in light and in dark. Do not set a background colour on a page section yourself: use a band.
 */
export function Band<T extends ElementType = "section">({ tone = "tint", as, className, ...rest }: BandProps<T>) {
  const Tag: ElementType = as ?? "section";
  const scope = tone === "forest" ? "dark" : tone === "sprout" || tone === "mist" ? "light" : undefined;
  return <Tag {...rest} data-theme={scope} className={cx("np-band", `np-band--${tone}`, className)} />;
}

export interface FeatureProps {
  /** A Lucide icon. It is decoration: the title says what the feature is. */
  icon: ReactNode;
  title: string;
  /** The level of the title, one below the heading of the section it sits in. Default 3. */
  headingLevel?: HeadingLevel | undefined;
  /** One or two plain sentences. */
  children?: ReactNode;
  className?: string | undefined;
}

/** An icon, a short title and a sentence: one promise or one step. Lay several out in a Grid. */
export function Feature({ icon, title, headingLevel = 3, children, className }: FeatureProps) {
  return (
    <div className={cx("np-feature", className)}>
      <span className="np-feature__icon" aria-hidden="true">
        {icon}
      </span>
      <div className="np-feature__body">
        <Heading level={headingLevel}>{title}</Heading>
        {children ? <Text tone="muted">{children}</Text> : null}
      </div>
    </div>
  );
}

export interface FactProps {
  /** The number or short word shown large, for example "460+". */
  value: string;
  /** What the value counts, in a few words. */
  label: string;
  className?: string | undefined;
}

/** One number with a label under it. It reads aloud as the value, then the label. */
export function Fact({ value, label, className }: FactProps) {
  return (
    <div className={cx("np-fact", className)}>
      <p className="np-fact__value">{value}</p>
      <p className="np-fact__label">{label}</p>
    </div>
  );
}
