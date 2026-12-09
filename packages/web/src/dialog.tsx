import { X } from "lucide-react";
import { Dialog as RadixDialog } from "radix-ui";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cx } from "./cx.js";

export const Dialog = RadixDialog.Root;
export const DialogTrigger = RadixDialog.Trigger;
/** Wrap a button in this to make it close the dialog. */
export const DialogClose = RadixDialog.Close;

export interface DialogContentProps extends Omit<ComponentPropsWithoutRef<typeof RadixDialog.Content>, "title"> {
  /** Required. Read out when the dialog opens. */
  title: string;
  description?: string | undefined;
  /** Buttons. On phones they stack, with the first one on top. */
  footer?: ReactNode;
  /** Text for the close key. */
  closeLabel?: string | undefined;
}

/** A modal box (decision 21B): centred on computers, a sheet at the bottom on phones. Focus stays inside and Escape closes it. */
export function DialogContent({ title, description, footer, closeLabel = "Close", className, children, ...rest }: DialogContentProps) {
  return (
    <RadixDialog.Portal>
      <RadixDialog.Overlay className="np-overlay" />
      <RadixDialog.Content {...rest} {...(description ? {} : { "aria-describedby": undefined })} className={cx("np-dialog", className)}>
        <div className="np-dialog__header">
          <RadixDialog.Title className="np-dialog__title">{title}</RadixDialog.Title>
          <RadixDialog.Close className="np-dialog__close np-ring" aria-label={closeLabel}>
            <X aria-hidden="true" />
          </RadixDialog.Close>
        </div>
        {description ? <RadixDialog.Description className="np-dialog__description">{description}</RadixDialog.Description> : null}
        {children ? <div className="np-dialog__body">{children}</div> : null}
        {footer ? <div className="np-dialog__footer">{footer}</div> : null}
      </RadixDialog.Content>
    </RadixDialog.Portal>
  );
}
