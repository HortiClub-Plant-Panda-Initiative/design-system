import { Leaf, Plus } from "lucide-react";
import { IconButton } from "./button.js";
import { cx } from "./cx.js";
import { Price } from "./price.js";

export interface PlantRowProps {
  name: string;
  /** One short line under the name. */
  description?: string | undefined;
  /** Price in rupees. */
  price: number;
  /** Price before the discount. */
  originalPrice?: number | undefined;
  image?: string | undefined;
  imageAlt?: string | undefined;
  /** The page for this plant. The name becomes the link. */
  href?: string | undefined;
  /** A small label such as "Popular". */
  badge?: string | undefined;
  soldOut?: boolean | undefined;
  onAdd: () => void;
  labels?: { add?: (name: string) => string; soldOut?: string; soldOutButton?: (name: string) => string } | undefined;
  className?: string | undefined;
}

/** One line of a nursery's plant list: small picture, name, price and an Add button. */
export function PlantRow({ name, description, price, originalPrice, image, imageAlt = "", href, badge, soldOut = false, onAdd, labels, className }: PlantRowProps) {
  const text = {
    add: (n: string) => `Add ${n}`,
    soldOut: "Sold out",
    soldOutButton: (n: string) => `${n} is sold out`,
    ...labels,
  };
  return (
    <article className={cx("np-plant-row", soldOut && "np-plant-row--sold-out", className)}>
      <div className="np-plant-row__text">
        {badge ? <span className="np-plant-row__badge">{badge}</span> : null}
        <h3 className="np-plant-row__name">{href ? <a href={href}>{name}</a> : name}</h3>
        {description ? <p className="np-plant-row__description">{description}</p> : null}
        <div className="np-plant-row__price">
          <Price amount={price} {...(originalPrice !== undefined ? { original: originalPrice } : {})} />
          {soldOut ? <span className="np-plant-row__sold-out">{text.soldOut}</span> : null}
        </div>
      </div>
      <div className="np-plant-row__media">
        <span className="np-plant-row__picture">{image ? <img src={image} alt={imageAlt} loading="lazy" /> : <Leaf aria-hidden="true" />}</span>
        <IconButton label={soldOut ? text.soldOutButton(name) : text.add(name)} disabled={soldOut} onClick={onAdd} className="np-plant-row__add">
          <Plus aria-hidden="true" />
        </IconButton>
      </div>
    </article>
  );
}
