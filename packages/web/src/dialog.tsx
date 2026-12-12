import { X } from "lucide-react";
import { Dialog as RadixDialog } from "radix-ui";
import { useEffect, type ComponentPropsWithoutRef, type ReactNode } from "react";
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

/** While a dialog is open, tells the stylesheet how much of the bottom the phone keyboard covers, so the sheet sits above it. */
function useKeyboardInset() {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const root = document.documentElement;
    const update = () => {
      const values = {
        "--np-keyboard-inset": `${Math.max(0, Math.round(window.innerHeight - viewport.height - viewport.offsetTop))}px`,
        "--np-visual-height": `${Math.round(viewport.height * 0.95)}px`,
      };
      for (const [name, value] of Object.entries(values)) root.style.setProperty(name, value);
    };
    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
      root.style.removeProperty("--np-keyboard-inset");
      root.style.removeProperty("--np-visual-height");
    };
  }, []);
}

/** A modal box (decision 21B): centred on computers, a sheet at the bottom on phones. Focus stays inside and Escape closes it. */
export function DialogContent({ title, description, footer, closeLabel = "Close", className, children, ...rest }: DialogContentProps) {
  useKeyboardInset();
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
