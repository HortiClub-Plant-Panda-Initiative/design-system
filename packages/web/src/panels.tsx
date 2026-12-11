import { Check, Leaf } from "lucide-react";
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

export interface DetailRow {
  /** An icon from the approved set. */
  icon: ReactNode;
  /** What the line is about, for example "Address". */
  label: string;
  value: ReactNode;
}

export interface DetailListProps {
  title: string;
  rows: DetailRow[];
  headingLevel?: 2 | 3;
  id?: string | undefined;
  className?: string | undefined;
}

/** A bordered panel of facts, each with an icon, a small label and the value: where to collect an order, when it is ready. */
export function DetailList({ title, rows, headingLevel = 2, id, className }: DetailListProps) {
  const Heading = `h${headingLevel}` as "h2" | "h3";
  return (
    <section className={cx("np-panel", className)} aria-labelledby={id}>
      <div className="np-panel__head">
        <Heading className="np-panel__title" id={id}>
          {title}
        </Heading>
      </div>
      <dl className="np-detail-list">
        {rows.map((row) => (
          <div key={row.label} className="np-detail-list__row">
            <span className="np-detail-list__icon" aria-hidden="true">
              {row.icon}
            </span>
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export interface OrderLine {
  id: string;
  name: string;
  /** The size or pot, for example "Medium ceramic pot". */
  detail?: string | undefined;
  quantity: number;
  image?: string | undefined;
  /** The line price, for example a Price. */
  price: ReactNode;
}

export interface OrderLinesProps {
  /** Name of the list for screen readers, for example "Items in your order". */
  label: string;
  lines: OrderLine[];
  className?: string | undefined;
}

/** What is in the order: a small photo, the name and size, how many, and the line price. */
export function OrderLines({ label, lines, className }: OrderLinesProps) {
  return (
    <ul aria-label={label} className={cx("np-order-lines", className)}>
      {lines.map((line) => (
        <li key={line.id} className="np-order-lines__item">
          <span className="np-order-lines__photo">{line.image ? <img src={line.image} alt="" loading="lazy" /> : <Leaf aria-hidden="true" />}</span>
          <span className="np-order-lines__text">
            <span className="np-order-lines__name">{line.name}</span>
            {line.detail ? <span className="np-order-lines__detail">{line.detail}</span> : null}
            <span className="np-order-lines__detail">Quantity {line.quantity}</span>
          </span>
          <span className="np-order-lines__price">{line.price}</span>
        </li>
      ))}
    </ul>
  );
}
