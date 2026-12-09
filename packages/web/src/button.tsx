import type { ComponentPropsWithRef } from "react";

export type ButtonVariant = "primary" | "secondary" | "warm";
export type ButtonSize = "default" | "large";

export interface ButtonStyleOptions {
  /** primary: the main action. secondary: any other action. warm: a single highlight per screen. */
  variant?: ButtonVariant | undefined;
  /** default is 44 px tall. large is 56 px with 18 px text (the rider app, decision 43C). */
  size?: ButtonSize | undefined;
  /** Fill the width of the parent. */
  block?: boolean | undefined;
}

/** The class names for a button. Use it to style a link that must look like a button. */
export function buttonClassName({
  variant = "primary",
  size = "default",
  block = false,
  className,
}: ButtonStyleOptions & { className?: string | undefined } = {}): string {
  return [
    "np-button",
    `np-button--${variant}`,
    size === "large" && "np-button--large",
    block && "np-button--block",
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

export type ButtonProps = ComponentPropsWithRef<"button"> & ButtonStyleOptions;

/** Sticker button (decisions 2C, 15C, 17B). Needs tokens.css and styles.css loaded once per app. */
export function Button({ variant, size, block, className, type = "button", ...rest }: ButtonProps) {
  return <button type={type} className={buttonClassName({ variant, size, block, className })} {...rest} />;
}
