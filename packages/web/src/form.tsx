import { useRef, type ComponentPropsWithoutRef, type FormEvent, type KeyboardEvent } from "react";

export interface FormProps extends Omit<ComponentPropsWithoutRef<"form">, "onSubmit"> {
  /** Called once when the person submits. Further submits are ignored while `busy` is true. */
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  /** True while the request runs. A second Enter or click does nothing until it ends. */
  busy?: boolean | undefined;
}

const FIELDS = 'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="checkbox"]):not([type="radio"]):not([disabled]), select:not([disabled]), textarea:not([disabled])';

/**
 * A form that behaves like a good phone form on a laptop too. Enter in a field moves to the next field, and only the last
 * field submits. Enter in a text area still adds a line, and Enter on a button still presses it. While `busy` is true a
 * second submit is ignored.
 */
export function Form({ onSubmit, busy = false, onKeyDown, noValidate, ...rest }: FormProps) {
  const sending = useRef(false);
  sending.current = busy;
  const keydown = (e: KeyboardEvent<HTMLFormElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
    const target = e.target as HTMLElement;
    if (target.tagName !== "INPUT") return;
    const fields = Array.from(e.currentTarget.querySelectorAll<HTMLElement>(FIELDS)).filter((f) => !f.closest("[hidden]"));
    const at = fields.indexOf(target);
    const next = at >= 0 ? fields[at + 1] : undefined;
    if (next) {
      e.preventDefault();
      next.focus();
    }
  };
  return (
    <form
      {...rest}
      noValidate={noValidate}
      aria-busy={busy || undefined}
      onKeyDown={keydown}
      onSubmit={(e) => {
        if (sending.current) {
          e.preventDefault();
          return;
        }
        onSubmit(e);
      }}
    />
  );
}
