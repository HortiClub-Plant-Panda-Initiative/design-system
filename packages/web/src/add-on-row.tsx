import { Check, Leaf, Plus } from "lucide-react";
import { IconButton } from "./button.js";
import { cx } from "./cx.js";
import { Price } from "./price.js";

export interface AddOnRowProps {
  name: string;
  price: number;
  image?: string | undefined;
  imageAlt?: string | undefined;
  /** True once it is in the basket. Add then turns off and shows a tick. */
  added?: boolean | undefined;
  onAdd: () => void;
  labels?: { add?: (name: string) => string; added?: (name: string) => string } | undefined;
  className?: string | undefined;
}

/** A small row for "Popular with your order": picture, name, price and a one-tap add. */
export function AddOnRow({ name, price, image, imageAlt = "", added = false, onAdd, labels, className }: AddOnRowProps) {
  const text = { add: (n: string) => `Add ${n}`, added: (n: string) => `${n} is in your basket`, ...labels };
  return (
    <div className={cx("np-add-on-row", className)}>
      <span className="np-add-on-row__picture">{image ? <img src={image} alt={imageAlt} loading="lazy" /> : <Leaf aria-hidden="true" />}</span>
      <div className="np-add-on-row__text">
        <p className="np-add-on-row__name">{name}</p>
        <Price amount={price} />
      </div>
      <IconButton label={added ? text.added(name) : text.add(name)} disabled={added} onClick={onAdd}>
        {added ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}
      </IconButton>
    </div>
  );
}
