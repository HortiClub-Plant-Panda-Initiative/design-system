import { tokens } from "@horticlub-plant-panda-initiative/tokens/native";
import { DropdownMenu as RadixMenu } from "radix-ui";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { cx } from "./cx.js";

export const Menu = RadixMenu.Root;
export const MenuTrigger = RadixMenu.Trigger;

/** The list of actions (decision 20B): a panel on computers, a sheet with big rows on phones. */
export function MenuContent({ className, align = "end", ...rest }: ComponentPropsWithRef<typeof RadixMenu.Content>) {
  return (
    <RadixMenu.Portal>
      <RadixMenu.Content align={align} sideOffset={tokens.space["2"]} collisionPadding={tokens.space["2"]} {...rest} className={cx("np-menu__content", className)} />
    </RadixMenu.Portal>
  );
}

export interface MenuItemProps extends Omit<ComponentPropsWithRef<typeof RadixMenu.Item>, "children"> {
  /** One Lucide icon. */
  icon?: ReactNode;
  /** For actions that remove something. Shown in the error colour, with the same words and icon as any other item. */
  destructive?: boolean | undefined;
  children: ReactNode;
}

export function MenuItem({ icon, destructive, className, children, ...rest }: MenuItemProps) {
  return (
    <RadixMenu.Item {...rest} className={cx("np-menu__item", destructive && "np-menu__item--destructive", className)}>
      {icon}
      <span>{children}</span>
    </RadixMenu.Item>
  );
}

export function MenuLabel({ className, ...rest }: ComponentPropsWithRef<typeof RadixMenu.Label>) {
  return <RadixMenu.Label {...rest} className={cx("np-menu__label", className)} />;
}

export function MenuSeparator({ className, ...rest }: ComponentPropsWithRef<typeof RadixMenu.Separator>) {
  return <RadixMenu.Separator {...rest} className={cx("np-menu__separator", className)} />;
}
