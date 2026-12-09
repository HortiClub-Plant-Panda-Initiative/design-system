import { Slot } from "radix-ui";
import type { ComponentPropsWithRef, MouseEvent } from "react";
import { cx } from "./cx.js";

export type ButtonVariant = "primary" | "secondary" | "warm";
export type ButtonSize = "default" | "large";

export interface ButtonStyleOptions {
  /** primary: the main action. secondary: any other action. warm: a single highlight per screen. */
  variant?: ButtonVariant | undefined;
  /** default is 44 px tall. large is 56 px with 18 px text (the rider app, decision 43C). */
  size?: ButtonSize | undefined;
  /** Fill the width of the parent. */
  block?: boolean | undefined;
  /** Shows three dots in place of the label while work is under way (decision 23A). */
  loading?: boolean | undefined;
  /** A square button that holds only an icon. See IconButton. */
  iconOnly?: boolean | undefined;
}

/** The class names for a button. Use it to style a link that must look like a button. */
export function buttonClassName({
  variant = "primary",
  size = "default",
  block = false,
  loading = false,
  iconOnly = false,
  className,
}: ButtonStyleOptions & { className?: string | undefined } = {}): string {
  return cx(
    "np-button",
    `np-button--${variant}`,
    size === "large" && "np-button--large",
    block && "np-button--block",
    loading && "np-button--loading",
    iconOnly && "np-button--icon",
    className,
  );
}

export type ButtonProps = ComponentPropsWithRef<"button"> &
  ButtonStyleOptions & {
    /** Render the child element (for example a router link) with the button's look. */
    asChild?: boolean | undefined;
  };

/** Sticker button (decisions 2C, 15C, 17B). Needs tokens.css and styles.css loaded once per app. */
export function Button({
  variant,
  size,
  block,
  loading,
  iconOnly,
  asChild,
  className,
  type = "button",
  onClick,
  children,
  ...rest
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      {...(asChild ? {} : { type })}
      className={buttonClassName({ variant, size, block, loading, iconOnly, className })}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      onClick={(e: MouseEvent<HTMLButtonElement>) => {
        if (loading) {
          e.preventDefault();
          return;
        }
        onClick?.(e);
      }}
      {...rest}
    >
      {/* With asChild the slot needs exactly one child, so the loading dots are only added to a real button. */}
      {asChild ? (
        children
      ) : (
        <>
          {children}
          {loading ? (
            <span className="np-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          ) : null}
        </>
      )}
    </Comp>
  );
}

export type IconButtonProps = Omit<ButtonProps, "children" | "iconOnly" | "block" | "asChild"> & {
  /** What the button does. Required, because the button has no visible text. */
  label: string;
  /** One Lucide icon. */
  children: React.ReactNode;
};

/** A square 44 px button with one icon (decision 4B icons, 2C sticker). */
export function IconButton({ label, variant = "secondary", children, ...rest }: IconButtonProps) {
  return (
    <Button variant={variant} iconOnly aria-label={label} {...rest}>
      {children}
    </Button>
  );
}
