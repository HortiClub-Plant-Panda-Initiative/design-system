import { Check, CircleCheck, CircleX, House, Package, ShoppingBag, Truck, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { StatusLabel, type StatusTone } from "./badge.js";
import { cx } from "./cx.js";
import { Price } from "./price.js";

export type OrderStatus = "placed" | "packing" | "on-the-way" | "delivered" | "cancelled";

export interface OrderStatusInfo {
  label: string;
  tone: StatusTone;
  icon: LucideIcon;
}

/** The words, colour and icon of each order state. Every app reads them from here so they never drift apart. */
export const ORDER_STATUS: Record<OrderStatus, OrderStatusInfo> = {
  placed: { label: "Placed", tone: "neutral", icon: ShoppingBag },
  packing: { label: "Packing", tone: "warning", icon: Package },
  "on-the-way": { label: "On the way", tone: "info", icon: Truck },
  delivered: { label: "Delivered", tone: "success", icon: CircleCheck },
  cancelled: { label: "Cancelled", tone: "danger", icon: CircleX },
};

/** The sticker label for an order state (decision 32B). */
export function OrderStatusLabel({ status, className }: { status: OrderStatus; className?: string | undefined }) {
  const info = ORDER_STATUS[status];
  const Icon = info.icon;
  return (
    <StatusLabel tone={info.tone} icon={<Icon aria-hidden="true" />} {...(className ? { className } : {})}>
      {info.label}
    </StatusLabel>
  );
}

export interface OrderCardProps {
  orderNumber: string;
  nurseryName: string;
  /** Already formatted for the person, for example "9 Dec, 2:10 pm". */
  placedAt: string;
  status: OrderStatus;
  /** For example "2 plants and 1 pot". */
  itemsSummary: string;
  total: number;
  href?: string | undefined;
  /** Buttons at the bottom, such as Track order or Order again. */
  actions?: ReactNode;
  className?: string | undefined;
}

/** One order in a list: number, nursery, when, state, what is in it, and the total. */
export function OrderCard({ orderNumber, nurseryName, placedAt, status, itemsSummary, total, href, actions, className }: OrderCardProps) {
  return (
    <article className={cx("np-card", "np-order-card", href && "np-card--interactive", className)}>
      <div className="np-card__body">
        <div className="np-order-card__head">
          <h3 className="np-card__title">
            {href ? (
              <a className="np-card__link" href={href}>
                {nurseryName}
              </a>
            ) : (
              nurseryName
            )}
          </h3>
          <OrderStatusLabel status={status} />
        </div>
        <p className="np-order-card__meta">
          Order {orderNumber}, {placedAt}
        </p>
        <p className="np-order-card__items">{itemsSummary}</p>
        <div className="np-order-card__foot">
          <Price amount={total} />
          {actions ? <div className="np-order-card__actions">{actions}</div> : null}
        </div>
      </div>
    </article>
  );
}

const FLOW: Exclude<OrderStatus, "cancelled">[] = ["placed", "packing", "on-the-way", "delivered"];
const STEP_ICON: Record<(typeof FLOW)[number], LucideIcon> = { placed: ShoppingBag, packing: Package, "on-the-way": Truck, delivered: House };
const STEP_LABEL: Record<(typeof FLOW)[number], string> = { placed: "Order placed", packing: "Packed", "on-the-way": "On the way", delivered: "Delivered" };

export interface OrderTimelineProps {
  status: OrderStatus;
  /** Time for each step that has happened, for example { placed: "2:10 pm" }. */
  times?: Partial<Record<OrderStatus, string>>;
  /** A line under a step, for example the rider's estimate under On the way. */
  details?: Partial<Record<OrderStatus, string>>;
  /** "vertical" lists every step with its time. "bar" is the short four-step version for inside a card. */
  layout?: "vertical" | "bar";
  /** Name for screen readers. */
  label?: string;
  className?: string | undefined;
}

/** How far an order has got (decision 33). The state is written in words as well as shown, so colour never works alone. */
export function OrderTimeline({ status, times, details, layout = "vertical", label = "Order progress", className }: OrderTimelineProps) {
  const cancelled = status === "cancelled";
  // A cancelled order shows only the steps it got through (the ones with a time), then Cancelled.
  const steps = cancelled ? FLOW.filter((step) => step === "placed" || times?.[step]) : FLOW;
  const reached = cancelled ? steps.length : FLOW.indexOf(status as (typeof FLOW)[number]);
  return (
    <ol aria-label={label} className={cx("np-timeline", layout === "bar" && "np-timeline--bar", className)}>
      {steps.map((step, i) => {
        const state = i < reached ? "done" : i === reached ? (status === "delivered" ? "done" : "now") : "next";
        const Icon = STEP_ICON[step];
        const spoken = state === "done" ? "Done" : state === "now" ? "Now" : "Next";
        return (
          <li key={step} className="np-timeline__step" data-state={state} {...(state === "now" ? { "aria-current": "step" as const } : {})}>
            <span className="np-timeline__dot">{state === "done" && layout === "vertical" ? <Check aria-hidden="true" /> : <Icon aria-hidden="true" />}</span>
            <span className="np-timeline__text">
              <span className="np-timeline__label">
                {STEP_LABEL[step]}
                <span className="np-sr-only">, {spoken}</span>
              </span>
              {times?.[step] && layout === "vertical" ? <span className="np-timeline__time">{times[step]}</span> : null}
              {details?.[step] && layout === "vertical" ? <span className="np-timeline__time">{details[step]}</span> : null}
            </span>
          </li>
        );
      })}
      {cancelled ? (
        <li className="np-timeline__step" data-state="cancelled" aria-current="step">
          <span className="np-timeline__dot">
            <CircleX aria-hidden="true" />
          </span>
          <span className="np-timeline__text">
            <span className="np-timeline__label">Cancelled</span>
            {times?.cancelled ? <span className="np-timeline__time">{times.cancelled}</span> : null}
            {details?.cancelled ? <span className="np-timeline__time">{details.cancelled}</span> : null}
          </span>
        </li>
      ) : null}
    </ol>
  );
}
