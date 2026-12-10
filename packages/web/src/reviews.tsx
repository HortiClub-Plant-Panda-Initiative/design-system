import { cx } from "./cx.js";
import { Rating } from "./rating.js";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-11-28" becomes "28 Nov 2026". Written by hand so the server and the browser always agree. */
function shortDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-");
  const month = MONTHS[Number(m) - 1];
  return y && d && month ? `${Number(d)} ${month} ${y}` : iso;
}

export interface ReviewCardProps {
  name: string;
  /** 1 to 5. */
  rating: number;
  /** The day it was written, as YYYY-MM-DD. */
  date: string;
  text?: string | undefined;
  className?: string | undefined;
}

/** One review: who, the stars, when and what they wrote. */
export function ReviewCard({ name, rating, date, text, className }: ReviewCardProps) {
  return (
    <article className={cx("np-review", className)}>
      <div className="np-review__head">
        <p className="np-review__name">{name}</p>
        <time className="np-review__date" dateTime={date.slice(0, 10)}>
          {shortDate(date)}
        </time>
      </div>
      <Rating value={rating} size="sm" />
      {text ? <p className="np-review__text">{text}</p> : null}
    </article>
  );
}

export type StarCounts = Record<1 | 2 | 3 | 4 | 5, number>;

export function starSpreadTotal(counts: StarCounts): number {
  return counts[1] + counts[2] + counts[3] + counts[4] + counts[5];
}

export interface StarSpreadProps {
  counts: StarCounts;
  labels?: { list?: string; none?: string; reviews?: (n: number) => string; stars?: (n: number) => string } | undefined;
  className?: string | undefined;
}

const STARS = [5, 4, 3, 2, 1] as const;

/** The average and a bar for each star count, so a buyer sees how the reviews are spread. */
export function StarSpread({ counts, labels, className }: StarSpreadProps) {
  const text = {
    list: "Reviews by stars",
    none: "No reviews yet",
    reviews: (n: number) => `${n} ${n === 1 ? "review" : "reviews"}`,
    stars: (n: number) => (n === 1 ? "1 star" : `${n} stars`),
    ...labels,
  };
  const total = starSpreadTotal(counts);
  if (total === 0) return <p className={cx("np-star-spread", "np-star-spread--empty", className)}>{text.none}</p>;
  const average = STARS.reduce((sum, s) => sum + s * counts[s], 0) / total;
  return (
    <div className={cx("np-star-spread", className)}>
      <div className="np-star-spread__summary">
        <Rating value={average} />
        <p className="np-star-spread__total">{text.reviews(total)}</p>
      </div>
      <ul aria-label={text.list} className="np-star-spread__bars">
        {STARS.map((s) => (
          <li key={s} className="np-star-spread__row">
            <span className="np-star-spread__label">{text.stars(s)}</span>
            <span
              role="progressbar"
              aria-label={text.stars(s)}
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={counts[s]}
              className="np-star-spread__track"
            >
              <span className="np-star-spread__bar" style={{ width: `${(counts[s] / total) * 100}%` }} />
            </span>
            <span className="np-star-spread__count">{counts[s]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
