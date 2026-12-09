import { ChevronLeft, ChevronRight } from "lucide-react";
import { Fragment, type MouseEvent, type ReactNode } from "react";
import { cx } from "./cx.js";

export interface Crumb {
  label: string;
  /** Leave out on the last crumb, the page you are on. */
  href?: string | undefined;
}

export interface BreadcrumbProps {
  items: Crumb[];
  /** Name for screen readers. */
  label?: string | undefined;
  className?: string | undefined;
}

/** Where this page sits: Home, then each step down. The last item is the current page and is not a link. */
export function Breadcrumb({ items, label = "Breadcrumb", className }: BreadcrumbProps) {
  return (
    <nav aria-label={label} className={cx("np-breadcrumb", className)}>
      <ol className="np-breadcrumb__list">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <Fragment key={`${i}-${item.label}`}>
              <li className="np-breadcrumb__item">
                {last || !item.href ? (
                  <span className="np-breadcrumb__current" {...(last ? { "aria-current": "page" as const } : {})}>
                    {item.label}
                  </span>
                ) : (
                  <a className="np-breadcrumb__link np-ring" href={item.href}>
                    {item.label}
                  </a>
                )}
              </li>
              {last ? null : (
                <li className="np-breadcrumb__sep" aria-hidden="true">
                  <ChevronRight />
                </li>
              )}
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}

type Slot = number | "gap-start" | "gap-end";

/** Which page numbers to show: always the first and last, the pages around this one, and a gap where numbers are left out. Seven slots when there are enough pages, so the bar never changes width. */
export function pageSlots(page: number, pageCount: number, siblings = 1): Slot[] {
  const total = siblings * 2 + 5;
  if (pageCount <= total) return Array.from({ length: pageCount }, (_, i) => i + 1);
  const left = Math.max(page - siblings, 2);
  const right = Math.min(page + siblings, pageCount - 1);
  const gapLeft = left > 3;
  const gapRight = right < pageCount - 2;
  const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  if (!gapLeft && gapRight) return [...range(1, 3 + siblings * 2), "gap-end", pageCount];
  if (gapLeft && !gapRight) return [1, "gap-start", ...range(pageCount - (2 + siblings * 2), pageCount)];
  return [1, "gap-start", ...range(left, right), "gap-end", pageCount];
}

export interface PaginationProps {
  /** The current page, starting at 1. */
  page: number;
  pageCount: number;
  onPageChange?: ((page: number) => void) | undefined;
  /** Makes every item a real link, for pages that load from the server. */
  hrefFor?: ((page: number) => string) | undefined;
  siblings?: number | undefined;
  label?: string | undefined;
  labels?: { previous?: string; next?: string; page?: (n: number) => string; status?: (page: number, pageCount: number) => string } | undefined;
  className?: string | undefined;
}

/** Page numbers with Previous and Next. Phones get Previous, "Page 2 of 9" and Next, so every key stays 44 px. */
export function Pagination({ page, pageCount, onPageChange, hrefFor, siblings = 1, label = "Pagination", labels, className }: PaginationProps) {
  if (pageCount <= 1) return null;
  const text = {
    previous: "Previous page",
    next: "Next page",
    page: (n: number) => `Page ${n}`,
    status: (p: number, c: number) => `Page ${p} of ${c}`,
    ...labels,
  };
  const current = Math.min(Math.max(page, 1), pageCount);

  const item = (target: number, content: ReactNode, ariaLabel: string, extra?: { current?: boolean; disabled?: boolean; className?: string }) => {
    const classes = cx("np-pagination__item", "np-ring", extra?.className);
    if (extra?.disabled) {
      return (
        <button type="button" className={classes} aria-label={ariaLabel} disabled>
          {content}
        </button>
      );
    }
    if (hrefFor) {
      return (
        <a
          className={classes}
          href={hrefFor(target)}
          aria-label={ariaLabel}
          {...(extra?.current ? { "aria-current": "page" as const } : {})}
          onClick={onPageChange ? (e: MouseEvent) => {
            e.preventDefault();
            onPageChange(target);
          } : undefined}
        >
          {content}
        </a>
      );
    }
    return (
      <button type="button" className={classes} aria-label={ariaLabel} {...(extra?.current ? { "aria-current": "page" as const } : {})} onClick={() => onPageChange?.(target)}>
        {content}
      </button>
    );
  };

  return (
    <nav aria-label={label} className={cx("np-pagination", className)}>
      <ul className="np-pagination__list">
        <li>{item(current - 1, <ChevronLeft aria-hidden="true" />, text.previous, { disabled: current === 1 })}</li>
        {pageSlots(current, pageCount, siblings).map((slot) =>
          typeof slot === "number" ? (
            <li key={slot} className="np-pagination__number">
              {item(slot, slot, text.page(slot), { current: slot === current })}
            </li>
          ) : (
            <li key={slot} className="np-pagination__gap" aria-hidden="true">
              …
            </li>
          ),
        )}
        <li className="np-pagination__status">{text.status(current, pageCount)}</li>
        <li>{item(current + 1, <ChevronRight aria-hidden="true" />, text.next, { disabled: current === pageCount })}</li>
      </ul>
    </nav>
  );
}
