import { Tabs as RadixTabs } from "radix-ui";
import type { ComponentPropsWithRef } from "react";
import { cx } from "./cx.js";

/** Tabs switch between views of the same thing, such as Details, Reviews and Care. Arrow keys move between tabs. */
export function Tabs({ className, ...rest }: ComponentPropsWithRef<typeof RadixTabs.Root>) {
  return <RadixTabs.Root {...rest} className={cx("np-tabs", className)} />;
}

/** Give the list an aria-label that names what the tabs switch, for example "Plant information". */
export function TabsList({ className, ...rest }: ComponentPropsWithRef<typeof RadixTabs.List>) {
  return <RadixTabs.List {...rest} className={cx("np-tabs__list", className)} />;
}

export function TabsTrigger({ className, ...rest }: ComponentPropsWithRef<typeof RadixTabs.Trigger>) {
  return <RadixTabs.Trigger {...rest} className={cx("np-tabs__trigger", className)} />;
}

export function TabsContent({ className, ...rest }: ComponentPropsWithRef<typeof RadixTabs.Content>) {
  return <RadixTabs.Content {...rest} className={cx("np-tabs__content", className)} />;
}
