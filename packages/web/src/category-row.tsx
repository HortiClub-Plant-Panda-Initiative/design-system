import { Leaf } from "lucide-react";
import { ToggleGroup as RadixToggleGroup } from "radix-ui";
import { useState } from "react";
import { cx } from "./cx.js";

export interface CategoryRowItem {
  value: string;
  label: string;
  /** A photo for the round picture. Without one a leaf is drawn. */
  image?: string | undefined;
}

export interface CategoryRowProps {
  /** Name of the row for screen readers, for example "Categories". */
  label: string;
  items: CategoryRowItem[];
  value?: string | undefined;
  defaultValue?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
  className?: string | undefined;
}

/** The home page category row: a round picture over a name, scrolling sideways. One is always chosen. */
export function CategoryRow({ label, items, value, defaultValue = "", onValueChange, className }: CategoryRowProps) {
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  return (
    <RadixToggleGroup.Root
      type="single"
      aria-label={label}
      value={current}
      className={cx("np-category-row", className)}
      onValueChange={(next) => {
        if (next === "") return;
        if (value === undefined) setInner(next);
        onValueChange?.(next);
      }}
    >
      {items.map((item) => (
        <RadixToggleGroup.Item key={item.value} value={item.value} className="np-category-row__item np-ring">
          <span className="np-category-row__picture">{item.image ? <img src={item.image} alt="" loading="lazy" /> : <Leaf aria-hidden="true" />}</span>
          <span className="np-category-row__label">{item.label}</span>
        </RadixToggleGroup.Item>
      ))}
    </RadixToggleGroup.Root>
  );
}

export interface CategoryLinkItem {
  label: string;
  href: string;
  image?: string | undefined;
}

export interface CategoryLinksProps {
  /** Name of the list for screen readers, for example "Categories". */
  label: string;
  items: CategoryLinkItem[];
  className?: string | undefined;
}

/** Categories as big round pictures over names. Each one is a link to its own page, so the list can wrap on a wide screen and scroll sideways on a phone. */
export function CategoryLinks({ label, items, className }: CategoryLinksProps) {
  return (
    <nav aria-label={label} className={cx("np-category-links", className)}>
      <ul className="np-category-links__list">
        {items.map((item) => (
          <li key={item.href}>
            <a href={item.href} className="np-category-links__item np-ring">
              <span className="np-category-row__picture">{item.image ? <img src={item.image} alt="" loading="lazy" /> : <Leaf aria-hidden="true" />}</span>
              <span className="np-category-row__label">{item.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
