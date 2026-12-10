import { Store } from "lucide-react";
import { useId } from "react";
import { Button } from "./button.js";
import { cx } from "./cx.js";
import { Drawer, DrawerContent } from "./drawer.js";
import { EmptyState } from "./feedback.js";
import { Price } from "./price.js";
import { Skeleton } from "./loading.js";

export interface NurseryCartItem {
  id: string;
  name: string;
  variant?: string | undefined;
  quantity: number;
  unitPrice: number;
}

export interface NurseryCartSummary {
  id: string;
  nursery: string;
  /** The nursery logo. A shop icon stands in without one. */
  logo?: string | undefined;
  items: NurseryCartItem[];
}

export interface CartsDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  carts: NurseryCartSummary[];
  /** Called with the cart id when the person checks out one nursery's basket. */
  onCheckout: (cartId: string) => void;
  loading?: boolean | undefined;
  labels?: {
    title?: string;
    description?: string;
    checkout?: (nursery: string) => string;
    subtotal?: string;
    emptyTitle?: string;
    emptyDescription?: string;
    loading?: string;
  } | undefined;
  className?: string | undefined;
}

function CartBlock({ cart, onCheckout, text }: { cart: NurseryCartSummary; onCheckout: (id: string) => void; text: { checkout: (n: string) => string; subtotal: string } }) {
  const headingId = useId();
  const subtotal = cart.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  return (
    <section aria-labelledby={headingId} className="np-carts-drawer__block">
      <div className="np-carts-drawer__head">
        <span className="np-carts-drawer__logo">{cart.logo ? <img src={cart.logo} alt="" /> : <Store aria-hidden="true" />}</span>
        <h3 id={headingId} className="np-carts-drawer__nursery">
          {cart.nursery}
        </h3>
      </div>
      <ul className="np-carts-drawer__items">
        {cart.items.map((i) => (
          <li key={i.id}>
            {i.quantity} {"×"} {i.name}
            {i.variant ? <span className="np-carts-drawer__variant"> ({i.variant})</span> : null}
          </li>
        ))}
      </ul>
      <div className="np-carts-drawer__subtotal">
        <span>{text.subtotal}</span>
        <Price amount={subtotal} />
      </div>
      <Button block onClick={() => onCheckout(cart.id)} aria-label={text.checkout(cart.nursery)}>
        Check out
      </Button>
    </section>
  );
}

/** Every basket the person has, one block per nursery, each with its own checkout button. An order holds one nursery's plants only. */
export function CartsDrawer({ open, onOpenChange, carts, onCheckout, loading = false, labels, className }: CartsDrawerProps) {
  const text = {
    title: "Your baskets",
    description: "Each nursery has its own basket and its own checkout.",
    checkout: (n: string) => `Check out ${n}`,
    subtotal: "Subtotal",
    emptyTitle: "No baskets yet",
    emptyDescription: "Add a plant and it will wait for you here.",
    loading: "Loading your baskets",
    ...labels,
  };
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent title={text.title} description={text.description} side="right">
        <div className={cx("np-carts-drawer", className)} aria-busy={loading}>
          {loading ? (
            <>
              <span className="np-sr-only" role="status">
                {text.loading}
              </span>
              <Skeleton shape="card" />
              <Skeleton shape="card" />
            </>
          ) : carts.length === 0 ? (
            <EmptyState title={text.emptyTitle} description={text.emptyDescription} headingLevel={3} />
          ) : (
            carts.map((c) => <CartBlock key={c.id} cart={c} onCheckout={onCheckout} text={text} />)
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
