import { Bike, Check, Clock, Heart, Leaf, MapPin, Package, Sprout, Store, Trash } from "lucide-react";
import { useEffect, useRef, useState, type ComponentPropsWithoutRef, type ElementType, type ReactNode } from "react";
import { Button, IconButton } from "./button.js";
import { ChipGroup, ChipGroupItem } from "./chip.js";
import { cx } from "./cx.js";
import { formatPrice } from "@nurserypanda/tokens/format";
import { discountPercent, Price } from "./price.js";
import { Rating } from "./rating.js";
import { QuantityStepper } from "./stepper.js";
import { Tag } from "./badge.js";

interface PhotoProps {
  src?: string | undefined;
  /** Leave empty when the name beside the photo already says what it shows. */
  alt?: string | undefined;
  fallback: ReactNode;
  ratio: "square" | "wide";
  /** The photo is near the top of the page and may be the largest thing on screen: load it at once, before other images. */
  priority?: boolean | undefined;
  children?: ReactNode;
}

/** The photo area of a card. With no photo it shows a tinted block and an icon. */
function Photo({ src, alt = "", fallback, ratio, priority = false, children }: PhotoProps) {
  return (
    <div className={cx("np-photo", `np-photo--${ratio}`)}>
      {src ? (
        <img className="np-photo__img" src={src} alt={alt} {...(priority ? { loading: "eager" as const, fetchPriority: "high" as const } : { loading: "lazy" as const })} />
      ) : (
        <span className="np-photo__empty">{fallback}</span>
      )}
      {children}
    </div>
  );
}

export interface PlantVariant {
  /** Stable id, for example "6in". */
  value: string;
  /** What the chip says, for example "6 in". */
  label: string;
  price: number;
  /** Price before the discount. */
  originalPrice?: number | undefined;
  outOfStock?: boolean | undefined;
}

export interface PlantCardProps {
  name: string;
  /** The page for this plant. The whole card opens it, except the size chips and the Add button. */
  href?: string | undefined;
  image?: string | undefined;
  imageAlt?: string | undefined;
  /** Set on the first card or two of a page, when the photo is in view without scrolling: it then loads at once instead of lazily. */
  priority?: boolean | undefined;
  /** The nursery that sells it, shown under the name. An order holds plants from one nursery only, so the person must see whose plant this is. */
  nursery?: string | undefined;
  /** Care facts such as "Pet friendly". */
  tags?: string[] | undefined;
  /** One or more sizes. With one, the size chips are hidden. */
  variants: PlantVariant[];
  defaultVariant?: string | undefined;
  onVariantChange?: ((value: string) => void) | undefined;
  /**
   * Called with the chosen variant value when the person presses Add to cart. Return a promise when adding takes a request:
   * the card says Adding while it waits and Added only when it resolves. If it rejects the card goes back to Add to cart,
   * so show the reason yourself, for example in a toast.
   */
  onAdd: (variant: string) => void | Promise<void>;
  labels?: { add?: string; adding?: string; added?: string; outOfStock?: string; size?: string; addedAnnouncement?: string };
  /** Whether the plant is saved. Used with onSavedChange, which draws a heart on the photo. */
  saved?: boolean | undefined;
  onSavedChange?: ((saved: boolean) => void) | undefined;
  saveLabels?: { save?: string; remove?: string } | undefined;
  className?: string | undefined;
}

const ADDED_MS = 2000;

/** The plant card with the size picker built in (decision 30D): photo, discount, care tags, price, sizes, Add to cart. */
export function PlantCard({ name, href, image, imageAlt, priority, nursery, tags, variants, defaultVariant, onVariantChange, onAdd, labels, saved = false, onSavedChange, saveLabels, className }: PlantCardProps) {
  const first = variants.find((v) => !v.outOfStock) ?? variants[0];
  const [chosen, setChosen] = useState(defaultVariant ?? first?.value ?? "");
  const [added, setAdded] = useState(false);
  const [adding, setAdding] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timer.current);
    };
  }, []);
  const variant = variants.find((v) => v.value === chosen) ?? first;
  if (!variant) return null;
  const off = discountPercent(variant.originalPrice, variant.price);
  const text = { add: "Add to cart", adding: "Adding", added: "Added", outOfStock: "Out of stock", size: "Size", addedAnnouncement: `${name} added to cart`, ...labels };

  const add = async () => {
    if (adding) return;
    setAdding(true);
    try {
      await onAdd(variant.value);
    } catch {
      if (mounted.current) setAdding(false);
      return;
    }
    if (!mounted.current) return;
    setAdding(false);
    setAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), ADDED_MS);
  };

  const title = href ? (
    <a className="np-card__link" href={href}>
      {name}
    </a>
  ) : (
    name
  );

  return (
    <article className={cx("np-card", "np-plant-card", href && "np-card--interactive", className)}>
      <Photo src={image} alt={imageAlt} fallback={<Leaf aria-hidden="true" />} ratio="square" priority={priority}>
        {off > 0 ? <span className="np-plant-card__off">{off}% off</span> : null}
        {onSavedChange ? (
          <IconButton
            label={saved ? (saveLabels?.remove ?? `Remove ${name} from saved`) : (saveLabels?.save ?? `Save ${name}`)}
            className="np-plant-card__save"
            aria-pressed={saved}
            onClick={() => onSavedChange(!saved)}
          >
            <Heart aria-hidden="true" />
          </IconButton>
        ) : null}
      </Photo>
      <div className="np-card__body">
        <h3 className="np-card__title">{title}</h3>
        {nursery ? (
          <p className="np-plant-card__nursery">
            <Store aria-hidden="true" />
            {nursery}
          </p>
        ) : null}
        {tags && tags.length > 0 ? (
          <div className="np-card__tags">
            {tags.map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
          </div>
        ) : null}
        <Price amount={variant.price} original={variant.originalPrice} />
        {variants.length > 1 ? (
          <ChipGroup
            aria-label={text.size}
            value={variant.value}
            onValueChange={(v) => {
              setChosen(v);
              onVariantChange?.(v);
            }}
            className="np-card__control"
          >
            {variants.map((v) => (
              <ChipGroupItem key={v.value} value={v.value} disabled={v.outOfStock}>
                {v.label}
              </ChipGroupItem>
            ))}
          </ChipGroup>
        ) : null}
        <Button
          block
          className={cx("np-card__control", "np-plant-card__add")}
          disabled={variant.outOfStock || adding}
          onClick={() => void add()}
          {...(added ? { "data-added": "" } : {})}
        >
          {variant.outOfStock ? (
            text.outOfStock
          ) : adding ? (
            text.adding
          ) : added ? (
            <>
              <Check aria-hidden="true" />
              {text.added}
              <Sprout aria-hidden="true" className="np-plant-card__sprout" />
            </>
          ) : (
            text.add
          )}
        </Button>
        <span role="status" className="np-sr-only">
          {added ? text.addedAnnouncement : ""}
        </span>
      </div>
    </article>
  );
}

export interface NurseryCardProps {
  name: string;
  href?: string | undefined;
  image?: string | undefined;
  imageAlt?: string | undefined;
  /** Set on the first card or two of a page, when the photo is in view without scrolling: it then loads at once instead of lazily. */
  priority?: boolean | undefined;
  /** Neighbourhood, never a full address. Leave out whatever the nursery has no real figure for. */
  area?: string | undefined;
  distanceKm?: number | undefined;
  etaMinutes?: number | undefined;
  /** How many plants and products the nursery lists. */
  itemCount?: number | undefined;
  rating?: number | undefined;
  reviewCount?: number | undefined;
  closed?: boolean | undefined;
  closedLabel?: string | undefined;
  /** Delivery fee to the chosen address. 0 shows "Free delivery". Leave out while no address is chosen. */
  deliveryFee?: number | undefined;
  /** The fee is the lowest one, not the fee to this visitor. The card says "from". */
  deliveryFrom?: boolean | undefined;
  /** Order total above which delivery is free. */
  freeDeliveryOver?: number | undefined;
  /** The nursery is past the longest trip we deliver. The card says so instead of a fee. */
  tooFar?: boolean | undefined;
  tooFarLabel?: string | undefined;
  /** What the nursery sells, shown as one line. */
  categories?: string[] | undefined;
  /** Small labels on the photo, for example "New" or "Top rated". */
  badges?: string[] | undefined;
  /** Shows a heart on the photo. True when the visitor has saved this nursery. Needs `onSavedChange`. */
  saved?: boolean | undefined;
  /** Called with the new state when the heart is pressed. Leave out to show no heart. */
  onSavedChange?: ((saved: boolean) => void) | undefined;
  /** Names for the heart button. Default: "Save {name}" and "Remove {name} from saved". */
  saveLabels?: { save?: string; remove?: string } | undefined;
  className?: string | undefined;
}

/** The nursery card customers browse first (decision 29A): wide photo, name and rating, then whichever of area, distance, time and item count are known. */
export function NurseryCard({ name, href, image, imageAlt, priority, area, distanceKm, etaMinutes, itemCount, rating, reviewCount, closed, closedLabel = "Closed now", deliveryFee, deliveryFrom, freeDeliveryOver, tooFar = false, tooFarLabel = "Too far for delivery", categories, badges, saved = false, onSavedChange, saveLabels, className }: NurseryCardProps) {
  const hasMeta = area !== undefined || distanceKm !== undefined || etaMinutes !== undefined || itemCount !== undefined;
  return (
    <article className={cx("np-card", "np-nursery-card", href && "np-card--interactive", closed && "np-nursery-card--closed", className)}>
      <Photo src={image} alt={imageAlt} fallback={<Store aria-hidden="true" />} ratio="wide" priority={priority}>
        {closed ? <span className="np-nursery-card__closed">{closedLabel}</span> : null}
        {badges && badges.length > 0 ? (
          <ul className="np-nursery-card__badges">
            {badges.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        ) : null}
        {onSavedChange ? (
          <IconButton
            label={saved ? (saveLabels?.remove ?? `Remove ${name} from saved`) : (saveLabels?.save ?? `Save ${name}`)}
            className="np-nursery-card__save"
            aria-pressed={saved}
            onClick={() => onSavedChange(!saved)}
          >
            <Heart aria-hidden="true" />
          </IconButton>
        ) : null}
      </Photo>
      <div className="np-card__body">
        <div className="np-nursery-card__head">
          <h3 className="np-card__title">
            {href ? (
              <a className="np-card__link" href={href}>
                {name}
              </a>
            ) : (
              name
            )}
          </h3>
          {rating !== undefined ? <Rating value={rating} count={reviewCount} size="sm" /> : null}
        </div>
        {hasMeta ? (
          <ul className="np-nursery-card__meta">
            {area !== undefined ? (
              <li>
                <MapPin aria-hidden="true" />
                {area}
              </li>
            ) : null}
            {distanceKm !== undefined ? <li>{distanceKm} km</li> : null}
            {etaMinutes !== undefined ? (
              <li>
                <Clock aria-hidden="true" />
                {etaMinutes} min
              </li>
            ) : null}
            {itemCount !== undefined ? (
              <li>
                <Package aria-hidden="true" />
                {itemCount} {itemCount === 1 ? "item" : "items"}
              </li>
            ) : null}
          </ul>
        ) : null}
        {tooFar ? (
          <p className="np-nursery-card__delivery">
            <Bike aria-hidden="true" />
            <span>{tooFarLabel}</span>
          </p>
        ) : deliveryFee !== undefined ? (
          <p className="np-nursery-card__delivery">
            <Bike aria-hidden="true" />
            <span>{deliveryFee === 0 ? "Free delivery" : deliveryFrom ? `Delivery from ${formatPrice(deliveryFee)}` : `${formatPrice(deliveryFee)} delivery`}</span>
            {freeDeliveryOver !== undefined && deliveryFee > 0 ? <span>Free over {formatPrice(freeDeliveryOver)}</span> : null}
          </p>
        ) : null}
        {categories && categories.length > 0 ? <p className="np-nursery-card__categories">{categories.join(" \u00b7 ")}</p> : null}
      </div>
    </article>
  );
}

export interface CategoryCardProps {
  name: string;
  href?: string | undefined;
  image?: string | undefined;
  imageAlt?: string | undefined;
  /** Set on the first cards of a page, when the photo is in view without scrolling: it then loads at once instead of lazily. */
  priority?: boolean | undefined;
  /** How many plants and products are in the category. */
  itemCount?: number | undefined;
  className?: string | undefined;
}

/** A category to browse: a cover photo, the name and how many items it holds. The photo is a tinted block with a sprout until the category has one. */
export function CategoryCard({ name, href, image, imageAlt, priority, itemCount, className }: CategoryCardProps) {
  return (
    <article className={cx("np-card", "np-category-card", href && "np-card--interactive", className)}>
      <Photo src={image} alt={imageAlt} fallback={<Sprout aria-hidden="true" />} ratio="wide" priority={priority} />
      <div className="np-card__body">
        <h3 className="np-card__title">
          {href ? (
            <a className="np-card__link" href={href}>
              {name}
            </a>
          ) : (
            name
          )}
        </h3>
        {itemCount !== undefined ? (
          <p className="np-category-card__count">
            {itemCount} {itemCount === 1 ? "item" : "items"}
          </p>
        ) : null}
      </div>
    </article>
  );
}

export interface CartItemProps {
  name: string;
  /** For example "6 in". */
  variant?: string | undefined;
  href?: string | undefined;
  image?: string | undefined;
  unitPrice: number;
  quantity: number;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
  max?: number | undefined;
  removeLabel?: string | undefined;
  className?: string | undefined;
}

/** One line of the cart: photo, name, size, quantity stepper, line price and a remove key. */
export function CartItem({ name, variant, href, image, unitPrice, quantity, onQuantityChange, onRemove, max, removeLabel, className }: CartItemProps) {
  return (
    <div className={cx("np-cart-item", className)}>
      <div className="np-cart-item__photo">
        <Photo src={image} fallback={<Leaf aria-hidden="true" />} ratio="square" />
      </div>
      <div className="np-cart-item__info">
        <p className="np-cart-item__name">
          {href ? (
            <a className="np-link" href={href}>
              {name}
            </a>
          ) : (
            name
          )}
        </p>
        {variant ? <p className="np-cart-item__variant">{variant}</p> : null}
        {quantity > 1 ? (
          <p className="np-cart-item__each">
            <Price amount={unitPrice} /> each
          </p>
        ) : null}
      </div>
      <div className="np-cart-item__price">
        <Price amount={unitPrice * quantity} />
      </div>
      <div className="np-cart-item__actions">
        <QuantityStepper label={`${name} quantity`} value={quantity} onValueChange={onQuantityChange} max={max ?? 99} />
        <IconButton label={removeLabel ?? `Remove ${name}`} variant="secondary" onClick={onRemove}>
          <Trash aria-hidden="true" />
        </IconButton>
      </div>
    </div>
  );
}

export type CardProps<T extends ElementType = "div"> = {
  /** What to render as. Pass a router link to make the whole card one link. Default: a div. */
  as?: T;
  /** Lifts the card on hover and focus. Set it on a card that opens something. */
  interactive?: boolean | undefined;
  children: ReactNode;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "children">;

/** A plain boxed section with the sticker border. Put any content inside; the whole card can be a link with `as`. */
export function Card<T extends ElementType = "div">({ as, interactive = false, children, className, ...rest }: CardProps<T>) {
  const Tag: ElementType = as ?? "div";
  return (
    <Tag {...rest} className={cx("np-card", interactive && "np-card--interactive", className)}>
      <div className="np-card__body">{children}</div>
    </Tag>
  );
}
