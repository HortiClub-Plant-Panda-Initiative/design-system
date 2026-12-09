import { tokens } from "@horticlub-plant-panda-initiative/tokens/native";
import { Popover as RadixPopover } from "radix-ui";
import type { ComponentPropsWithRef } from "react";
import { cx } from "./cx.js";

export const Popover = RadixPopover.Root;
export const PopoverTrigger = RadixPopover.Trigger;
export const PopoverClose = RadixPopover.Close;

/** A panel that opens next to its trigger and holds more than a menu can, such as an address picker. Escape or a click outside closes it. */
export function PopoverContent({ className, align = "start", ...rest }: ComponentPropsWithRef<typeof RadixPopover.Content>) {
  return (
    <RadixPopover.Portal>
      <RadixPopover.Content align={align} sideOffset={tokens.space["2"]} collisionPadding={tokens.space["2"]} {...rest} className={cx("np-popover", className)} />
    </RadixPopover.Portal>
  );
}
