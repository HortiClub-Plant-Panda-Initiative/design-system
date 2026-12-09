import { Search, X } from "lucide-react";
import { useState, type ComponentPropsWithRef, type FormEvent } from "react";
import { cx } from "./cx.js";
import { useFieldControl } from "./field.js";

type Own = { invalid?: boolean | undefined };

export type InputProps = Omit<ComponentPropsWithRef<"input">, "size"> & Own;

/** Sticker box (decision 18A): 2 px dark border, hard shadow on focus. Put it in a Field for label, help and error. */
export function Input({ className, invalid, ...rest }: InputProps) {
  const control = useFieldControl({ id: rest.id, "aria-describedby": rest["aria-describedby"], invalid, "aria-invalid": rest["aria-invalid"] });
  return <input {...rest} {...control} className={cx("np-input", className)} />;
}

export type TextareaProps = ComponentPropsWithRef<"textarea"> & Own;

export function Textarea({ className, invalid, rows = 4, ...rest }: TextareaProps) {
  const control = useFieldControl({ id: rest.id, "aria-describedby": rest["aria-describedby"], invalid, "aria-invalid": rest["aria-invalid"] });
  return <textarea rows={rows} {...rest} {...control} className={cx("np-input", "np-textarea", className)} />;
}

export interface SearchBarProps {
  value?: string | undefined;
  defaultValue?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
  /** Called when the person presses Enter or the search key. */
  onSearch?: ((value: string) => void) | undefined;
  placeholder?: string | undefined;
  /** Accessible name. */
  label?: string | undefined;
  clearLabel?: string | undefined;
  name?: string | undefined;
  autoFocus?: boolean | undefined;
  className?: string | undefined;
  id?: string | undefined;
}

/** Search field with a clear button (decision 34A search first). */
export function SearchBar({
  value,
  defaultValue = "",
  onValueChange,
  onSearch,
  placeholder = "Search plants and nurseries",
  label = "Search",
  clearLabel = "Clear search",
  name = "q",
  autoFocus,
  className,
  id,
}: SearchBarProps) {
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  const set = (v: string) => {
    if (value === undefined) setInner(v);
    onValueChange?.(v);
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSearch?.(current);
  };
  return (
    <form role="search" aria-label={label} className={cx("np-search", className)} onSubmit={submit}>
      <Search aria-hidden="true" className="np-search__icon" />
      <input
        id={id}
        type="search"
        name={name}
        className="np-search__input"
        aria-label={label}
        placeholder={placeholder}
        value={current}
        autoFocus={autoFocus}
        enterKeyHint="search"
        onChange={(e) => set(e.target.value)}
      />
      {current ? (
        <button type="button" className="np-search__clear" aria-label={clearLabel} onClick={() => set("")}>
          <X aria-hidden="true" />
        </button>
      ) : null}
    </form>
  );
}
