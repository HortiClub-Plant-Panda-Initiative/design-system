import { DELIVERY_STEP_LABEL, deliveryStepState, deliveryTimelineSteps, ORDER_FLOW, ORDER_STATUS_META, ORDER_STEP_LABEL, stepState, timelineSteps, type DeliveryStage, type DeliveryStep, type OrderStatus } from "@nurserypanda/tokens/commerce";
import { Bike, Check, CircleCheck, Navigation, TriangleAlert, House, Package, RotateCcw, ShoppingBag, Store, Truck, X, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { StatusLabel, Tag, type StatusTone } from "./badge.js";
import { cx } from "./cx.js";
import { Price } from "./price.js";

export type { OrderStatus };

export interface OrderStatusInfo {
  label: string;
  tone: StatusTone;
  icon: LucideIcon;
}

/** The words, colour and icon of each order state. Every app reads them from here so they never drift apart. */
const STATUS_ICON: Record<OrderStatus, LucideIcon> = { placed: ShoppingBag, packing: Package, "on-the-way": Truck, delivered: CircleCheck, cancelled: X, returning: RotateCcw, returned: Package };

export const ORDER_STATUS = Object.fromEntries(
  (Object.keys(ORDER_STATUS_META) as OrderStatus[]).map((k) => [k, { ...ORDER_STATUS_META[k], icon: STATUS_ICON[k] }]),
) as Record<OrderStatus, OrderStatusInfo>;

/** An order the customer collects at the nursery has no rider: its third and last states have their own words. */
const PICKUP_STATUS_LABEL: Partial<Record<OrderStatus, string>> = { "on-the-way": "Ready to collect", delivered: "Collected" };
const PICKUP_STEP_LABEL: Partial<Record<OrderStatus, string>> = { packing: "Being prepared", "on-the-way": "Ready to collect", delivered: "Collected" };

/** The sticker label for an order state (decision 32B). `pickup` uses the words of an order collected at the nursery. */
export function OrderStatusLabel({ status, pickup = false, className }: { status: OrderStatus; pickup?: boolean; className?: string | undefined }) {
  const info = ORDER_STATUS[status];
  const Icon = pickup && status === "on-the-way" ? Store : info.icon;
  return (
    <StatusLabel tone={info.tone} icon={<Icon aria-hidden="true" />} {...(className ? { className } : {})}>
      {(pickup ? PICKUP_STATUS_LABEL[status] : undefined) ?? info.label}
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
  /** True when the customer collects the order at the nursery. */
  pickup?: boolean;
  href?: string | undefined;
  /** Buttons at the bottom, such as Track order or Order again. */
  actions?: ReactNode;
  className?: string | undefined;
}

/** One order in a list: number, nursery, when, state, what is in it, and the total. */
export function OrderCard({ orderNumber, nurseryName, placedAt, status, itemsSummary, total, pickup = false, href, actions, className }: OrderCardProps) {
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
          <OrderStatusLabel status={status} pickup={pickup} />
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

export interface AddressCardProps {
  /** The name the person gave the address, for example "Home". */
  label: string;
  /** Who receives the plants. */
  recipient: string;
  /** Street, area and city, already joined into one line. */
  address: string;
  phone?: string | undefined;
  /** What the rider was told, for example "Green gate". */
  instructions?: string | undefined;
  /** Marks the address used first at checkout. */
  isDefault?: boolean | undefined;
  /** Buttons at the bottom, such as Edit and Delete. */
  actions?: ReactNode;
  className?: string | undefined;
}

/** One address in the address book: its name, who it is for, the street, and what you can do with it. */
export function AddressCard({ label, recipient, address, phone, instructions, isDefault, actions, className }: AddressCardProps) {
  return (
    <article className={cx("np-card", "np-address-card", className)}>
      <div className="np-card__body">
        <div className="np-address-card__head">
          <h3 className="np-card__title">{label}</h3>
          {isDefault ? <Tag tone="accent">Default</Tag> : null}
        </div>
        <p className="np-address-card__line">
          {recipient}
          {phone ? `, ${phone}` : ""}
        </p>
        <p className="np-address-card__line">{address}</p>
        {instructions ? <p className="np-address-card__note">Directions: {instructions}</p> : null}
        {actions ? <div className="np-address-card__actions">{actions}</div> : null}
      </div>
    </article>
  );
}

const STEP_ICON: Record<(typeof ORDER_FLOW)[number], LucideIcon> = { placed: ShoppingBag, packing: Package, "on-the-way": Truck, delivered: House };

export interface OrderTimelineProps {
  status: OrderStatus;
  /** Time for each step that has happened, for example { placed: "2:10 pm" }. */
  times?: Partial<Record<OrderStatus, string>>;
  /** A line under a step, for example the rider's estimate under On the way. */
  details?: Partial<Record<OrderStatus, string>>;
  /** "vertical" lists every step with its time. "bar" is the short four-step version for inside a card. */
  layout?: "vertical" | "bar";
  /** True when the customer collects the order at the nursery: the steps read Being prepared, Ready to collect and Collected. */
  pickup?: boolean;
  /** Name for screen readers. */
  label?: string;
  className?: string | undefined;
}

/** How far an order has got (decision 33). The state is written in words as well as shown, so colour never works alone. */
export function OrderTimeline({ status, times, details, layout = "vertical", pickup = false, label = "Order progress", className }: OrderTimelineProps) {
  const { steps, reached, tail } = timelineSteps(status, times);
  const TailIcon = tail ? STATUS_ICON[tail] : X;
  const tailState = tail === "cancelled" ? "cancelled" : tail === "returning" ? "now" : "done";
  return (
    <ol aria-label={label} className={cx("np-timeline", layout === "bar" && "np-timeline--bar", className)}>
      {steps.map((step, i) => {
        const state = stepState(i, reached, status);
        const Icon = pickup && step === "on-the-way" ? Store : STEP_ICON[step];
        const spoken = state === "done" ? "Done" : state === "now" ? "Now" : "Next";
        return (
          <li key={step} className="np-timeline__step" data-state={state} {...(state === "now" ? { "aria-current": "step" as const } : {})}>
            <span className="np-timeline__dot">{state === "done" && layout === "vertical" ? <Check aria-hidden="true" /> : <Icon aria-hidden="true" />}</span>
            <span className="np-timeline__text">
              <span className="np-timeline__label">
                {(pickup ? PICKUP_STEP_LABEL[step] : undefined) ?? ORDER_STEP_LABEL[step]}
                <span className="np-sr-only">, {spoken}</span>
              </span>
              {times?.[step] && layout === "vertical" ? <span className="np-timeline__time">{times[step]}</span> : null}
              {details?.[step] && layout === "vertical" ? <span className="np-timeline__time">{details[step]}</span> : null}
            </span>
          </li>
        );
      })}
      {tail ? (
        <li className="np-timeline__step" data-state={tailState} {...(tail !== "returned" ? { "aria-current": "step" as const } : {})}>
          <span className="np-timeline__dot">
            <TailIcon aria-hidden="true" />
          </span>
          <span className="np-timeline__text">
            <span className="np-timeline__label">{ORDER_STATUS_META[tail].label}</span>
            {times?.[tail] ? <span className="np-timeline__time">{times[tail]}</span> : null}
            {details?.[tail] ? <span className="np-timeline__time">{details[tail]}</span> : null}
          </span>
        </li>
      ) : null}
    </ol>
  );
}

const DELIVERY_ICON: Record<DeliveryStep, LucideIcon> = { placed: ShoppingBag, rider: Bike, collecting: Package, "on-the-way": Truck, nearby: Navigation, delivered: House };

export interface DeliveryTimelineProps {
  /** The stage the backend sends for an order delivered inside two days. */
  stage: DeliveryStage;
  /** Time for a step that has happened, for example { placed: "2:10 pm" }. */
  times?: Partial<Record<DeliveryStep, string>>;
  /** A line under a step, for example the day under Delivered. */
  details?: Partial<Record<DeliveryStep, string>>;
  /** Written under the Late row when the stage is DELAYED, for example "New arrival: Friday 1 Jan". */
  delayNote?: string;
  label?: string;
  className?: string | undefined;
}

/** How far a delivery inside two days has got. A late order keeps its steps and ends with a Late row, so colour never works alone. */
export function DeliveryTimeline({ stage, times, details, delayNote, label = "Delivery progress", className }: DeliveryTimelineProps) {
  const { steps, reached, delivered, delayed } = deliveryTimelineSteps(stage);
  return (
    <ol aria-label={label} className={cx("np-timeline", className)}>
      {steps.map((step, i) => {
        const state = delayed && i === reached ? "next" : deliveryStepState(i, reached, delivered);
        const Icon = DELIVERY_ICON[step];
        const spoken = state === "done" ? "Done" : state === "now" ? "Now" : "Next";
        return (
          <li key={step} className="np-timeline__step" data-state={state} {...(state === "now" ? { "aria-current": "step" as const } : {})}>
            <span className="np-timeline__dot">{state === "done" ? <Check aria-hidden="true" /> : <Icon aria-hidden="true" />}</span>
            <span className="np-timeline__text">
              <span className="np-timeline__label">
                {DELIVERY_STEP_LABEL[step]}
                <span className="np-sr-only">, {spoken}</span>
              </span>
              {times?.[step] ? <span className="np-timeline__time">{times[step]}</span> : null}
              {details?.[step] ? <span className="np-timeline__time">{details[step]}</span> : null}
            </span>
          </li>
        );
      })}
      {delayed ? (
        <li className="np-timeline__step" data-state="now" aria-current="step">
          <span className="np-timeline__dot">
            <TriangleAlert aria-hidden="true" />
          </span>
          <span className="np-timeline__text">
            <span className="np-timeline__label">Late</span>
            {delayNote ? <span className="np-timeline__time">{delayNote}</span> : null}
          </span>
        </li>
      ) : null}
    </ol>
  );
}
