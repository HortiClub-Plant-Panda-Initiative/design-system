import { Avatar as RadixAvatar } from "radix-ui";
import { cx } from "./cx.js";

export interface AvatarProps {
  /** Person or business name. Used for the accessible name and for the initials when there is no photo. */
  name: string;
  src?: string | undefined;
  size?: "sm" | "md" | "lg";
  className?: string | undefined;
}

/** Up to two initials from a name. Works for any script. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const letters = words.length > 1 ? [words[0], words[words.length - 1]] : [words[0]];
  return letters.map((w) => Array.from(w ?? "")[0] ?? "").join("").toLocaleUpperCase();
}

/** A round photo with the initials as fallback while it loads or if it fails. */
export function Avatar({ name, src, size = "md", className }: AvatarProps) {
  return (
    <RadixAvatar.Root role="img" aria-label={name} className={cx("np-avatar", `np-avatar--${size}`, className)}>
      {src ? <RadixAvatar.Image src={src} alt="" className="np-avatar__image" /> : null}
      <RadixAvatar.Fallback className="np-avatar__fallback" {...(src ? { delayMs: 300 } : {})}>
        {initials(name)}
      </RadixAvatar.Fallback>
    </RadixAvatar.Root>
  );
}
