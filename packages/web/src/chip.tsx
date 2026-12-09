import { Slot, Toggle as RadixToggle, ToggleGroup as RadixToggleGroup } from "radix-ui";
import { Children, useState, type ComponentPropsWithRef, type ReactNode } from "react";
import { cx } from "./cx.js";

export interface ChipProps extends Omit<ComponentPropsWithRef<typeof RadixToggle.Root>, "children"> {
  children: ReactNode;
  /** One Lucide icon shown before the label. */
  icon?: ReactNode;
}

/** A filter or option you switch on and off, such as "Pet safe". Announced as a pressed button. */
export function Chip({ className, children, icon, ...rest }: ChipProps) {
  return (
    <RadixToggle.Root {...rest} className={cx("np-chip", className)}>
      {icon}
      {children}
    </RadixToggle.Root>
  );
}

interface ChipGroupBase {
  /** Name the group for screen readers, for example "Pot size". Give this or aria-labelledby. */
  "aria-label"?: string | undefined;
  "aria-labelledby"?: string | undefined;
  disabled?: boolean | undefined;
  /** One row that scrolls sideways by swipe, with the scrollbar hidden (decision 28C). */
  scroll?: boolean | undefined;
  className?: string | undefined;
  children: ReactNode;
}
export interface ChipGroupSingleProps extends ChipGroupBase {
  type?: "single";
  value?: string | undefined;
  defaultValue?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
  /** Let the person switch the chosen chip off. Off by default, so a size always stays chosen. */
  allowEmpty?: boolean | undefined;
}
export interface ChipGroupMultipleProps extends ChipGroupBase {
  type: "multiple";
  value?: string[] | undefined;
  defaultValue?: string[] | undefined;
  onValueChange?: ((value: string[]) => void) | undefined;
}
export type ChipGroupProps = ChipGroupSingleProps | ChipGroupMultipleProps;

/** A row of chips. Single choice is announced as radio buttons, multiple choice as pressed buttons. Arrow keys move between chips. */
export function ChipGroup(props: ChipGroupProps) {
  return props.type === "multiple" ? <Multiple {...props} /> : <Single {...props} />;
}

function groupClass({ scroll, className }: ChipGroupBase) {
  return cx("np-chips", scroll && "np-chips--scroll", className);
}
function aria(p: ChipGroupBase) {
  return { "aria-label": p["aria-label"], "aria-labelledby": p["aria-labelledby"] };
}

function Single(p: ChipGroupSingleProps) {
  const [inner, setInner] = useState(p.defaultValue ?? "");
  const value = p.value ?? inner;
  return (
    <RadixToggleGroup.Root
      type="single"
      value={value}
      disabled={p.disabled}
      className={groupClass(p)}
      {...aria(p)}
      onValueChange={(next) => {
        if (next === "" && !p.allowEmpty) return;
        if (p.value === undefined) setInner(next);
        p.onValueChange?.(next);
      }}
    >
      {p.children}
    </RadixToggleGroup.Root>
  );
}

function Multiple(p: ChipGroupMultipleProps) {
  return (
    <RadixToggleGroup.Root
      type="multiple"
      {...(p.value !== undefined ? { value: p.value } : {})}
      {...(p.defaultValue !== undefined ? { defaultValue: p.defaultValue } : {})}
      {...(p.onValueChange ? { onValueChange: p.onValueChange } : {})}
      disabled={p.disabled}
      className={groupClass(p)}
      {...aria(p)}
    >
      {p.children}
    </RadixToggleGroup.Root>
  );
}

export interface ChipGroupItemProps extends Omit<ComponentPropsWithRef<typeof RadixToggleGroup.Item>, "children"> {
  children: ReactNode;
  icon?: ReactNode;
}

export function ChipGroupItem({ className, children, icon, ...rest }: ChipGroupItemProps) {
  return (
    <RadixToggleGroup.Item {...rest} className={cx("np-chip", className)}>
      {icon}
      {children}
    </RadixToggleGroup.Item>
  );
}

export interface ChipLinkProps extends ComponentPropsWithRef<"a"> {
  /** Render the child element (for example a router link) with the chip's look. */
  asChild?: boolean | undefined;
  /** The page the link opens is the one showing now. */
  current?: boolean | undefined;
}

/** A link that looks like a chip, for a row of places to go such as categories. A chip switches an option; a chip link opens a page. */
export function ChipLink({ asChild, current, className, ...rest }: ChipLinkProps) {
  const Comp = asChild ? Slot.Root : "a";
  return <Comp {...rest} {...(current ? { "aria-current": "page" as const } : {})} className={cx("np-chip", "np-chip--link", className)} />;
}

export interface ChipLinkListProps {
  /** Name the list for screen readers, for example "Categories". */
  "aria-label"?: string | undefined;
  /** One row that swipes sideways with the scrollbar hidden. Wraps onto more lines when off. */
  scroll?: boolean | undefined;
  className?: string | undefined;
  /** ChipLink elements. Each is put in its own list item. */
  children: ReactNode;
}

/** A list of chip links. It is a real list, so a screen reader says how many places there are. */
export function ChipLinkList({ scroll, className, children, ...rest }: ChipLinkListProps) {
  return (
    <ul {...rest} className={cx("np-chips", "np-chips--links", scroll && "np-chips--scroll", className)}>
      {Children.map(children, (child) => (child ? <li className="np-chips__item">{child}</li> : null))}
    </ul>
  );
}
