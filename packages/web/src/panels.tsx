import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { cx } from "./cx.js";

export interface HoursRow {
  day: string;
  hours: string;
  closed?: boolean | undefined;
  /** The row for today is marked. */
  today?: boolean | undefined;
}

export interface HoursListProps {
  title: string;
  rows: HoursRow[];
  /** A short line next to the title, for example "Open now". */
  status?: ReactNode;
  headingLevel?: 2 | 3;
  id?: string | undefined;
  className?: string | undefined;
}

/** A week of opening hours in a bordered panel, one row a day, today in bold with a mark. */
export function HoursList({ title, rows, status, headingLevel = 2, id, className }: HoursListProps) {
  const Heading = `h${headingLevel}` as "h2" | "h3";
  return (
    <section className={cx("np-panel", className)} aria-labelledby={id}>
      <div className="np-panel__head">
        <Heading className="np-panel__title" id={id}>
          {title}
        </Heading>
        {status ? <div className="np-panel__status">{status}</div> : null}
      </div>
      <dl className="np-hours">
        {rows.map((row) => (
          <div key={row.day} className={cx("np-hours__row", row.today && "np-hours__row--today", row.closed && "np-hours__row--closed")}>
            <dt>
              {row.day}
              {row.today ? <span className="np-sr-only"> (today)</span> : null}
            </dt>
            <dd>{row.hours}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export interface InfoListProps {
  title: string;
  items: ReactNode[];
  headingLevel?: 2 | 3;
  id?: string | undefined;
  className?: string | undefined;
}

/** A bordered panel with a short ticked list, for notes such as how ordering works. */
export function InfoList({ title, items, headingLevel = 2, id, className }: InfoListProps) {
  const Heading = `h${headingLevel}` as "h2" | "h3";
  return (
    <section className={cx("np-panel", className)} aria-labelledby={id}>
      <div className="np-panel__head">
        <Heading className="np-panel__title" id={id}>
          {title}
        </Heading>
      </div>
      <ul className="np-info-list">
        {items.map((item, index) => (
          <li key={index}>
            <Check aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
