import { useState } from "react";
import { cx } from "./cx.js";
import { Input, type InputProps } from "./input.js";

export interface PasswordInputProps extends Omit<InputProps, "type"> {
  /** The words on the key while the password is hidden. */
  showLabel?: string | undefined;
  /** The words on the key while the password is shown. */
  hideLabel?: string | undefined;
}

/** A password field with a Show / Hide key at the end. Put it in a Field for the label, help and error. */
export function PasswordInput({ showLabel = "Show", hideLabel = "Hide", className, ...rest }: PasswordInputProps) {
  const [shown, setShown] = useState(false);
  return (
    <div className="np-password">
      <Input {...rest} type={shown ? "text" : "password"} className={cx("np-password__input", className)} />
      <button type="button" className="np-password__key np-ring" aria-label={`${shown ? hideLabel : showLabel} password`} onClick={() => setShown((v) => !v)}>
        {shown ? hideLabel : showLabel}
      </button>
    </div>
  );
}
