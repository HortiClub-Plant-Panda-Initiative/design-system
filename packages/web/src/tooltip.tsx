import { tokens } from "@horticlub-plant-panda-initiative/tokens/native";
import { Tooltip as RadixTooltip } from "radix-ui";
import type { ReactElement, ReactNode } from "react";
import { cx } from "./cx.js";

export interface TooltipProps {
  /** Short text. Do not put anything here that a person needs and cannot get another way: touch screens never show it. */
  content: ReactNode;
  /** One focusable element, such as an IconButton. */
  children: ReactElement;
  side?: "top" | "right" | "bottom" | "left";
  /** Milliseconds before it appears on hover. Focus shows it at once. */
  delayDuration?: number;
  className?: string | undefined;
}

/** A small label for an icon button. Shows on hover and keyboard focus, and hides with Escape. */
export function Tooltip({ content, children, side = "top", delayDuration = 300, className }: TooltipProps) {
  return (
    <RadixTooltip.Provider delayDuration={delayDuration}>
      <RadixTooltip.Root>
        <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
        <RadixTooltip.Portal>
          <RadixTooltip.Content side={side} sideOffset={tokens.space["2"]} collisionPadding={tokens.space["2"]} className={cx("np-tooltip", className)}>
            {content}
          </RadixTooltip.Content>
        </RadixTooltip.Portal>
      </RadixTooltip.Root>
    </RadixTooltip.Provider>
  );
}
