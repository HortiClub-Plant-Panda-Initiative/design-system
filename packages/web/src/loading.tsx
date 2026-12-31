import { LoaderCircle } from "lucide-react";
import { Progress as RadixProgress } from "radix-ui";
import type { CSSProperties } from "react";
import { cx } from "./cx.js";

export interface SkeletonProps {
  shape?: "text" | "block" | "circle" | "card" | "row";
  /** For text and row: how many lines. The last one is shorter. */
  lines?: number | undefined;
  /** For circle: matches the avatar sizes. */
  size?: "sm" | "md" | "lg";
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

/** A grey shape that stands in for content while it loads (decision 23A). Hidden from screen readers: put aria-busy on the region and announce it there. */
export function Skeleton({ shape = "block", lines = 1, size = "md", className, style }: SkeletonProps) {
  if (shape === "card") {
    return (
      <span className={cx("np-skeleton-card", className)} aria-hidden="true" style={style}>
        <span className="np-skeleton np-skeleton--photo" />
        <span className="np-skeleton-lines">
          <span className="np-skeleton np-skeleton--text" />
          <span className="np-skeleton np-skeleton--text np-skeleton--short" />
        </span>
      </span>
    );
  }
  if (shape === "row") {
    const rowLines = lines === 1 ? 2 : lines;
    return (
      <span className={cx("np-skeleton-row", className)} aria-hidden="true" style={style}>
        <span className="np-skeleton np-skeleton--thumb" />
        <span className="np-skeleton-lines">
          {Array.from({ length: rowLines }, (_, i) => (
            <span key={i} className={cx("np-skeleton", "np-skeleton--text", i === rowLines - 1 && "np-skeleton--short")} />
          ))}
        </span>
      </span>
    );
  }
  if (shape === "text") {
    return (
      <span className={cx("np-skeleton-lines", className)} aria-hidden="true" style={style}>
        {Array.from({ length: lines }, (_, i) => (
          <span key={i} className={cx("np-skeleton", "np-skeleton--text", i === lines - 1 && lines > 1 && "np-skeleton--short")} />
        ))}
      </span>
    );
  }
  return <span aria-hidden="true" style={style} className={cx("np-skeleton", `np-skeleton--${shape}`, shape === "circle" && `np-skeleton--${size}`, className)} />;
}

export interface SkeletonPageProps {
  /** shell: menu, top bar and a page. list: a title and rows. cards: a title and a grid of cards. detail: a title, a summary and sections. form: a title and fields. */
  variant?: "shell" | "list" | "cards" | "detail" | "form";
  /** Read out by screen readers. */
  label?: string | undefined;
  className?: string | undefined;
}

function PageBody({ variant }: { variant: "list" | "cards" | "detail" | "form" }) {
  return (
    <div className={cx("np-skeleton-page__body", `np-skeleton-page__body--${variant}`)}>
      <div className="np-skeleton-page__title">
        <Skeleton shape="text" lines={1} className="np-skeleton-page__heading" />
        <Skeleton shape="text" lines={1} className="np-skeleton-page__sub" />
      </div>
      {variant === "list" ? Array.from({ length: 6 }, (_, i) => <Skeleton key={i} shape="row" />) : null}
      {variant === "cards" ? (
        <div className="np-skeleton-page__grid">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} shape="card" />
          ))}
        </div>
      ) : null}
      {variant === "detail" ? (
        <>
          <Skeleton shape="block" className="np-skeleton-page__summary" />
          <Skeleton shape="text" lines={4} />
          <Skeleton shape="row" />
          <Skeleton shape="row" />
        </>
      ) : null}
      {variant === "form" ? Array.from({ length: 4 }, (_, i) => <Skeleton key={i} shape="block" />) : null}
    </div>
  );
}

/** A whole page in grey, centred in its column and the same width as the real page, for the first load and for route changes. */
export function SkeletonPage({ variant = "list", label = "Loading", className }: SkeletonPageProps) {
  if (variant === "shell") {
    return (
      <div role="status" aria-busy="true" className={cx("np-skeleton-page np-skeleton-page--shell", className)}>
        <aside className="np-skeleton-page__menu" aria-hidden="true">
          <Skeleton shape="block" className="np-skeleton-page__logo" />
          {Array.from({ length: 7 }, (_, i) => (
            <Skeleton key={i} shape="text" lines={1} />
          ))}
        </aside>
        <div className="np-skeleton-page__main">
          <div className="np-skeleton-page__bar" aria-hidden="true">
            <Skeleton shape="circle" size="sm" />
            <Skeleton shape="circle" size="md" />
          </div>
          <div aria-hidden="true">
            <PageBody variant="list" />
          </div>
        </div>
        <span className="np-sr-only">{label}</span>
      </div>
    );
  }
  return (
    <div role="status" aria-busy="true" className={cx("np-skeleton-page", className)}>
      <div aria-hidden="true">
        <PageBody variant={variant} />
      </div>
      <span className="np-sr-only">{label}</span>
    </div>
  );
}

export interface SpinnerProps {
  size?: "sm" | "md" | "lg";
  /** Read out by screen readers. */
  label?: string | undefined;
  className?: string | undefined;
}

/** A turning circle for work with no known length. Buttons use dots instead. */
export function Spinner({ size = "md", label = "Loading", className }: SpinnerProps) {
  return (
    <span role="status" className={cx("np-spinner", `np-spinner--${size}`, className)}>
      <LoaderCircle aria-hidden="true" />
      <span className="np-sr-only">{label}</span>
    </span>
  );
}

export interface ProgressProps {
  /** 0 to max. Leave out or pass null when the length is not known. */
  value?: number | null | undefined;
  max?: number | undefined;
  /** What is progressing, for example "Upload photo". */
  label: string;
  /** Show the percentage after the bar. */
  showValue?: boolean | undefined;
  className?: string | undefined;
}

/** A sticker bar that fills as work completes. */
export function Progress({ value = null, max = 100, label, showValue = false, className }: ProgressProps) {
  const known = typeof value === "number";
  const percent = known ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div className={cx("np-progress", className)}>
      <RadixProgress.Root value={known ? value : null} max={max} aria-label={label} className="np-progress__track">
        <RadixProgress.Indicator className="np-progress__bar" style={known ? { transform: `translateX(-${100 - percent}%)` } : undefined} />
      </RadixProgress.Root>
      {showValue && known ? (
        <span className="np-progress__value" aria-hidden="true">
          {Math.round(percent)}%
        </span>
      ) : null}
    </div>
  );
}
