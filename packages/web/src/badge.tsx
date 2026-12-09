import { CircleAlert, CircleCheck, Clock, Info, TriangleAlert, X } from "lucide-react";
import { useEffect, useRef, type ComponentPropsWithRef, type ReactNode } from "react";
import { cx } from "./cx.js";

export interface BadgeProps {
  count: number;
  /** Shows "99+" above this number. */
  max?: number | undefined;
  /** What is counted, read out after the number, for example "items in cart". */
  label?: string | undefined;
  showZero?: boolean | undefined;
  /** The icon or button the badge sits on. Leave out for a badge on its own. */
  children?: ReactNode;
  className?: string | undefined;
}

/** A count in a small sticker circle, for the cart and notifications. It bumps when the number changes. */
export function Badge({ count, max = 99, label, showZero = false, children, className }: BadgeProps) {
  const settled = useRef(false);
  useEffect(() => {
    settled.current = true;
  }, []);
  const hidden = count <= 0 && !showZero;
  const text = count > max ? `${max}+` : String(count);
  const badge = hidden ? null : (
    <span key={count} className={cx("np-badge", settled.current && "np-badge--bump", !children && className)}>
      <span aria-hidden="true">{text}</span>
      <span className="np-sr-only">{label ? `${count} ${label}` : count}</span>
    </span>
  );
  if (!children) return badge;
  return (
    <span className={cx("np-badge-anchor", className)}>
      {children}
      {badge}
    </span>
  );
}

type Removable = { onRemove: () => void; removeLabel: string } | { onRemove?: undefined; removeLabel?: undefined };

export type TagProps = Omit<ComponentPropsWithRef<"span">, "children"> &
  Removable & {
    tone?: "neutral" | "accent" | "warm";
    icon?: ReactNode;
    children: ReactNode;
  };

/** A short fact about a plant or an applied filter, such as "Low light" or "20% off". Add onRemove to make it removable. */
export function Tag({ tone = "neutral", icon, children, className, onRemove, removeLabel, ...rest }: TagProps) {
  return (
    <span {...rest} className={cx("np-tag", `np-tag--${tone}`, onRemove && "np-tag--removable", className)}>
      {icon}
      <span>{children}</span>
      {onRemove ? (
        <button type="button" className="np-tag__remove np-ring" aria-label={removeLabel} onClick={onRemove}>
          <X aria-hidden="true" />
        </button>
      ) : null}
    </span>
  );
}

export type StatusTone = "neutral" | "info" | "success" | "warning" | "danger";

const defaultIcon: Record<StatusTone, ReactNode> = {
  neutral: <Clock aria-hidden="true" />,
  info: <Info aria-hidden="true" />,
  success: <CircleCheck aria-hidden="true" />,
  warning: <TriangleAlert aria-hidden="true" />,
  danger: <CircleAlert aria-hidden="true" />,
};

export type StatusLabelProps = Omit<ComponentPropsWithRef<"span">, "children"> & {
  tone?: StatusTone;
  /** Replaces the icon that goes with the tone. Pass false for no icon. */
  icon?: ReactNode | false;
  /** Always the name of the state, so colour never works alone. */
  children: ReactNode;
};

/** Sticker label for a state, such as an order that is on the way (decision 32B). */
export function StatusLabel({ tone = "neutral", icon, children, className, ...rest }: StatusLabelProps) {
  return (
    <span {...rest} className={cx("np-status", `np-status--${tone}`, className)}>
      {icon === false ? null : (icon ?? defaultIcon[tone])}
      {children}
    </span>
  );
}
