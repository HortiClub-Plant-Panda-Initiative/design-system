import { CircleAlert, CircleCheck, CircleQuestionMark, Info, TriangleAlert, WifiOff, X } from "lucide-react";
import type { ReactNode } from "react";
import { IconButton } from "./button.js";
import { cx } from "./cx.js";

export type MascotPose = "happy" | "empty-cart" | "error" | "loading" | "order-done" | "delivering";

export interface MascotProps {
  pose: MascotPose;
  /** Where the mascot SVG files are served from. Copy the package's mascot folder there. */
  base?: string | undefined;
  /** Leave empty when the words beside the mascot say everything. */
  alt?: string | undefined;
  className?: string | undefined;
}

/** The panda in one of its six poses. Light and dark drawings are both in the page, and the theme shows one of them. */
export function Mascot({ pose, base = "/mascot", alt = "", className }: MascotProps) {
  const dir = base.replace(/\/$/, "");
  return (
    <span className={cx("np-mascot", className)}>
      <img className="np-mascot__img np-mascot__img--light" src={`${dir}/${pose}-light.svg`} alt={alt} />
      <img className="np-mascot__img np-mascot__img--dark" src={`${dir}/${pose}-dark.svg`} alt={alt} />
    </span>
  );
}

type HeadingLevel = 1 | 2 | 3 | 4;

interface StateText {
  title: string;
  description?: string | undefined;
  /** A button or link that moves the person on, such as Browse plants. */
  action?: ReactNode;
  /** The real heading level on the page. */
  headingLevel?: HeadingLevel | undefined;
  className?: string | undefined;
}

export interface EmptyStateProps extends StateText {
  /** Which pose to show. The empty cart is the default. */
  pose?: MascotPose | undefined;
  mascotBase?: string | undefined;
}

/** Nothing here yet (decision 36C): the mascot, one line on what is missing, and the next step. An empty screen is an invitation. */
export function EmptyState({ title, description, action, pose = "empty-cart", mascotBase, headingLevel = 2, className }: EmptyStateProps) {
  const Heading = `h${headingLevel}` as const;
  return (
    <div className={cx("np-state", "np-state--empty", className)}>
      <Mascot pose={pose} base={mascotBase} />
      <Heading className="np-state__title">{title}</Heading>
      {description ? <p className="np-state__text">{description}</p> : null}
      {action ? <div className="np-state__action">{action}</div> : null}
    </div>
  );
}

export type ErrorKind = "offline" | "failed" | "not-found";

const ERROR_PRESETS: Record<ErrorKind, { icon: ReactNode; title: string; description: string }> = {
  offline: { icon: <WifiOff aria-hidden="true" />, title: "You are offline", description: "Check your connection and try again." },
  failed: { icon: <CircleAlert aria-hidden="true" />, title: "This did not load", description: "The problem is on our side. Try again in a moment." },
  "not-found": { icon: <CircleQuestionMark aria-hidden="true" />, title: "We could not find that page", description: "It may have moved. Go back to the home page." },
};

export interface ErrorStateProps extends Omit<StateText, "title"> {
  /** A ready-made icon and wording. Anything you pass as title, description or icon replaces the preset. */
  kind?: ErrorKind | undefined;
  title?: string | undefined;
  icon?: ReactNode;
}

/** Something went wrong (decision 36C): a small icon and plain words, never the mascot, so it never looks like the panda caused it. */
export function ErrorState({ kind = "failed", title, description, icon, action, headingLevel = 2, className }: ErrorStateProps) {
  const preset = ERROR_PRESETS[kind];
  const Heading = `h${headingLevel}` as const;
  return (
    <div className={cx("np-state", "np-state--error", className)}>
      <span className="np-state__icon">{icon ?? preset.icon}</span>
      <Heading className="np-state__title">{title ?? preset.title}</Heading>
      <p className="np-state__text">{description ?? preset.description}</p>
      {action ? <div className="np-state__action">{action}</div> : null}
    </div>
  );
}

export type BannerTone = "info" | "success" | "warning" | "danger";

const BANNER_ICON: Record<BannerTone, ReactNode> = {
  info: <Info aria-hidden="true" />,
  success: <CircleCheck aria-hidden="true" />,
  warning: <TriangleAlert aria-hidden="true" />,
  danger: <CircleAlert aria-hidden="true" />,
};

export interface BannerProps {
  tone?: BannerTone | undefined;
  /** The short headline, for example "Delivery is slower today". */
  title?: string | undefined;
  /** One or two lines that say what to do or what to expect. */
  children?: ReactNode;
  /** A button or link under the text. */
  action?: ReactNode;
  /** Adds a close key. Leave out for a banner that must stay. */
  onDismiss?: (() => void) | undefined;
  dismissLabel?: string | undefined;
  className?: string | undefined;
}

/** A message that sits in the page. Icon and words always carry the meaning, so colour never works alone. Danger interrupts screen readers; the rest wait their turn. */
export function Banner({ tone = "info", title, children, action, onDismiss, dismissLabel = "Dismiss", className }: BannerProps) {
  return (
    <div role={tone === "danger" ? "alert" : "status"} className={cx("np-banner", `np-banner--${tone}`, className)}>
      <span className="np-banner__icon">{BANNER_ICON[tone]}</span>
      <div className="np-banner__body">
        {title ? <p className="np-banner__title">{title}</p> : null}
        {children ? <div className="np-banner__text">{children}</div> : null}
        {action ? <div className="np-banner__action">{action}</div> : null}
      </div>
      {onDismiss ? (
        <IconButton label={dismissLabel} variant="secondary" onClick={onDismiss} className="np-banner__dismiss">
          <X aria-hidden="true" />
        </IconButton>
      ) : null}
    </div>
  );
}
