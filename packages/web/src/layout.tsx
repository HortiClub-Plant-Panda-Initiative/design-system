import type { tokens } from "@nurserypanda/tokens/native";
import type { CSSProperties, ElementType, ReactNode } from "react";
import { cx } from "./cx.js";

/** A step on the spacing scale: "1" is 4 px, "4" is 16 px, "8" is 32 px. Only these are allowed. */
export type SpaceKey = keyof typeof tokens.space;

/** The CSS variable for a spacing step. Keys with a point, such as "0.5", are written with an underscore in CSS. */
const space = (key: SpaceKey) => `var(--np-space-${String(key).replace(".", "_")})`;

type Vars = CSSProperties & Record<`--np-${string}`, string | number | undefined>;

interface Base {
  /** The HTML element to use. Pick one that matches the meaning, such as "section" or "ul". */
  as?: ElementType;
  className?: string | undefined;
  children?: ReactNode;
  id?: string | undefined;
}

export interface StackProps extends Base {
  direction?: "column" | "row";
  /** Space between the children. */
  gap?: SpaceKey;
  align?: "start" | "center" | "end" | "stretch" | "baseline";
  justify?: "start" | "center" | "end" | "between";
  /** Let a row wrap onto the next line. */
  wrap?: boolean;
}

/** Lines children up in a column or a row with a set gap. */
export function Stack({ as: Tag = "div", direction = "column", gap = "4", align, justify, wrap, className, children, ...rest }: StackProps) {
  const style: Vars = { "--np-stack-gap": space(gap) };
  return (
    <Tag
      {...rest}
      style={style}
      className={cx("np-stack", direction === "row" && "np-stack--row", wrap && "np-stack--wrap", align && `np-stack--align-${align}`, justify && `np-stack--justify-${justify}`, className)}
    >
      {children}
    </Tag>
  );
}

export interface GridProps extends Base {
  /** Columns on phones. */
  cols?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Columns from 768 px wide. */
  colsMd?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Columns from 1024 px wide. */
  colsLg?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Columns from 1280 px wide. */
  colsXl?: 1 | 2 | 3 | 4 | 5 | 6;
  gap?: SpaceKey;
}

/** Equal columns that never push the page wider: a column shrinks before it overflows. Each breakpoint inherits the one before it. */
export function Grid({ as: Tag = "div", cols = 1, colsMd, colsLg, colsXl, gap = "4", className, children, ...rest }: GridProps) {
  const style: Vars = {
    "--np-grid-cols": cols,
    "--np-grid-cols-md": colsMd ?? cols,
    "--np-grid-cols-lg": colsLg ?? colsMd ?? cols,
    "--np-grid-cols-xl": colsXl ?? colsLg ?? colsMd ?? cols,
    "--np-grid-gap": space(gap),
  };
  return (
    <Tag {...rest} style={style} className={cx("np-grid", className)}>
      {children}
    </Tag>
  );
}

export interface ContainerProps extends Base {
  /** "page" is the full page width, for browsing. "content" is a little narrower, for carts, checkout and account pages. "narrow" suits forms and text pages. */
  size?: "page" | "content" | "narrow";
  /** "center" (default) centres the column. "start" keeps it against the start edge, as in portals next to a side menu. */
  align?: "center" | "start";
}

/** Centres page content, caps its width and adds the side padding for the screen size. */
export function Container({ as: Tag = "div", size = "page", align = "center", className, children, ...rest }: ContainerProps) {
  return (
    <Tag {...rest} className={cx("np-container", size === "content" && "np-container--content", size === "narrow" && "np-container--narrow", align === "start" && "np-container--start", className)}>
      {children}
    </Tag>
  );
}
