import { X } from "lucide-react";
import { Dialog as RadixDialog } from "radix-ui";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cx } from "./cx.js";

export const Drawer = RadixDialog.Root;
export const DrawerTrigger = RadixDialog.Trigger;
export const DrawerClose = RadixDialog.Close;

export interface DrawerContentProps extends Omit<ComponentPropsWithoutRef<typeof RadixDialog.Content>, "title"> {
  title: string;
  description?: string | undefined;
  side?: "left" | "right";
  /** Sticks to the bottom of the drawer, for example "Show 24 plants". */
  footer?: ReactNode;
  closeLabel?: string | undefined;
}

/** A panel that slides in from the side for filters, the cart or a menu. Behaves like a dialog: focus stays inside and Escape closes it. */
export function DrawerContent({ title, description, side = "right", footer, closeLabel = "Close", className, children, ...rest }: DrawerContentProps) {
  return (
    <RadixDialog.Portal>
      <RadixDialog.Overlay className="np-overlay" />
      <RadixDialog.Content {...rest} {...(description ? {} : { "aria-describedby": undefined })} className={cx("np-drawer", `np-drawer--${side}`, className)}>
        <div className="np-drawer__header">
          <RadixDialog.Title className="np-drawer__title">{title}</RadixDialog.Title>
          <RadixDialog.Close className="np-dialog__close np-ring" aria-label={closeLabel}>
            <X aria-hidden="true" />
          </RadixDialog.Close>
        </div>
        {description ? <RadixDialog.Description className="np-drawer__description">{description}</RadixDialog.Description> : null}
        <div className="np-drawer__body">{children}</div>
        {footer ? <div className="np-drawer__footer">{footer}</div> : null}
      </RadixDialog.Content>
    </RadixDialog.Portal>
  );
}
