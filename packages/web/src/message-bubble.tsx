import type { ReactNode } from "react";
import { cx } from "./cx.js";

export interface MessageBubbleProps {
  /** True for the signed-in person's own messages. They sit on the end side with the tint. */
  mine: boolean;
  /** Who wrote it. Shown above messages from others. */
  sender?: string | undefined;
  /** Already formatted, for example "2:10 pm". */
  time: string;
  /** The words. */
  text?: string | undefined;
  /** Links, photos or files under the words. */
  children?: ReactNode;
  className?: string | undefined;
}

/** One message in a chat. Your own are on the end side with the tint and the word You, so colour never works alone. */
export function MessageBubble({ mine, sender, time, text, children, className }: MessageBubbleProps) {
  return (
    <div className={cx("np-bubble-row", className)} data-mine={mine ? "" : undefined}>
      <div className="np-bubble" role="group" aria-label={`${mine ? "You" : (sender ?? "Message")}, ${time}`}>
        <p className="np-bubble__who">{mine ? "You" : (sender ?? "")}</p>
        {text ? <p className="np-bubble__text">{text}</p> : null}
        {children}
        <p className="np-bubble__time">{time}</p>
      </div>
    </div>
  );
}
