import { Toggle as RadixToggle, ToggleGroup as RadixToggleGroup } from "radix-ui";
import { useState, type ComponentPropsWithRef, type ReactNode } from "react";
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
