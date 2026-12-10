import type { ReactNode } from "react";
import { CartItem } from "./cards.js";
import { cx } from "./cx.js";
import { EmptyState } from "./feedback.js";
import { Price } from "./price.js";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs.js";

export interface CartPanelLine {
  id: string;
  name: string;
  /** For example "6 in". */
  variant?: string | undefined;
  image?: string | undefined;
  href?: string | undefined;
  unitPrice: number;
  quantity: number;
  max?: number | undefined;
}

export type CartMode = "delivery" | "pickup";

export interface CartPanelProps {
  /** The nursery this basket belongs to. */
  title: string;
  lines: CartPanelLine[];
  mode: CartMode;
  onModeChange: (mode: CartMode) => void;
  /** Which ways to get the order are on offer. With only one, the tabs are not shown. Default: both. */
  modes?: CartMode[] | undefined;
  onQuantityChange: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
  /** Under the subtotal, usually the checkout button. */
  children?: ReactNode;
  labels?: {
    delivery?: string;
    pickup?: string;
    modes?: string;
    subtotal?: string;
    emptyTitle?: string;
    emptyDescription?: string;
  } | undefined;
  className?: string | undefined;
}

/** The basket for one nursery: its lines, the subtotal, and the choice between delivery and pick-up. */
export function CartPanel({ title, lines, mode, onModeChange, modes = ["delivery", "pickup"], onQuantityChange, onRemove, children, labels, className }: CartPanelProps) {
  const text = {
    delivery: "Delivery",
    pickup: "Pick-up",
    modes: "How to get your order",
    subtotal: "Subtotal",
    emptyTitle: "Your basket is empty",
    emptyDescription: "Add a plant from this nursery to start an order.",
    ...labels,
  };
  const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
  const renderLines = () => (
    <ul className="np-cart-panel__lines">
      {lines.map((l) => (
        <li key={l.id}>
          <CartItem
            name={l.name}
            variant={l.variant}
            image={l.image}
            href={l.href}
            unitPrice={l.unitPrice}
            quantity={l.quantity}
            max={l.max}
            onQuantityChange={(q) => onQuantityChange(l.id, q)}
            onRemove={() => onRemove(l.id)}
          />
        </li>
      ))}
    </ul>
  );
  return (
    <section className={cx("np-cart-panel", className)} aria-label={title}>
      <h2 className="np-cart-panel__title">{title}</h2>
      {lines.length === 0 ? (
        <EmptyState title={text.emptyTitle} description={text.emptyDescription} headingLevel={3} className="np-cart-panel__empty" />
      ) : modes.length < 2 ? (
        <>
          {renderLines()}
          <div className="np-cart-panel__subtotal">
            <span>{text.subtotal}</span>
            <Price amount={subtotal} />
          </div>
          {children}
        </>
      ) : (
        <Tabs value={mode} onValueChange={(v) => onModeChange(v as CartMode)}>
          <TabsList aria-label={text.modes}>
            {modes.map((m) => (
              <TabsTrigger key={m} value={m}>
                {m === "delivery" ? text.delivery : text.pickup}
              </TabsTrigger>
            ))}
          </TabsList>
          {modes.map((m) => (
            <TabsContent key={m} value={m}>
              {renderLines()}
              <div className="np-cart-panel__subtotal">
                <span>{text.subtotal}</span>
                <Price amount={subtotal} />
              </div>
              {children}
            </TabsContent>
          ))}
        </Tabs>
      )}
    </section>
  );
}
