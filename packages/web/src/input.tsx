import { Search, X } from "lucide-react";
import { useId, useState, type ComponentPropsWithRef, type FormEvent, type KeyboardEvent } from "react";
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

export interface SearchSuggestion {
  id: string;
  label: string;
  /** A second line, for example the nursery and the price. */
  description?: string | undefined;
  /** A small photo shown before the label. */
  image?: string | undefined;
  /** Where the suggestion goes when no `onSuggestionSelect` handles the choice. */
  href: string;
  /** The heading it sits under, for example "Plants". Items with the same group are listed together. */
  group?: string | undefined;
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
  /** "large" is a taller field for a hero. Default is the normal control height. */
  size?: "default" | "large" | undefined;
  /**
   * Turns on suggestions under the field while the person types. Pass an empty list while there is nothing to show.
   * Leave it out for a plain search field.
   */
  suggestions?: SearchSuggestion[] | undefined;
  /** True while the suggestions for the typed text are on their way. */
  suggestionsLoading?: boolean | undefined;
  /** Called when a suggestion is chosen. Without it the browser follows the suggestion's address. */
  onSuggestionSelect?: ((suggestion: SearchSuggestion) => void) | undefined;
  /** Fewest typed characters before suggestions show. Default 2. */
  suggestionsMinLength?: number | undefined;
  labels?: { suggestions?: string; loading?: string; empty?: string; seeAll?: (value: string) => string; count?: (n: number) => string } | undefined;
}

/** Search field with a clear button (decision 34A search first). With `suggestions` it also shows matches while the person types. */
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
  size = "default",
  suggestions,
  suggestionsLoading = false,
  onSuggestionSelect,
  suggestionsMinLength = 2,
  labels,
}: SearchBarProps) {
  const [inner, setInner] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const listId = useId();
  const current = value ?? inner;
  const text = {
    suggestions: "Suggestions",
    loading: "Searching",
    empty: "No matches",
    seeAll: (q: string) => `See all results for \u201c${q}\u201d`,
    count: (n: number) => (n === 1 ? "1 suggestion" : `${n} suggestions`),
    ...labels,
  };

  const typed = current.trim();
  const suggest = suggestions !== undefined;
  const ready = suggest && typed.length >= suggestionsMinLength;
  const items = ready ? suggestions : [];
  const seeAll = ready && onSearch !== undefined;
  const total = items.length + (seeAll ? 1 : 0);
  const showPanel = ready && open;
  const expanded = showPanel && total > 0;
  const optionId = (i: number) => `${listId}-option-${i}`;

  const set = (v: string) => {
    if (value === undefined) setInner(v);
    setOpen(true);
    setActive(-1);
    onValueChange?.(v);
  };
  const close = () => {
    setOpen(false);
    setActive(-1);
  };
  const choose = (item: SearchSuggestion) => {
    close();
    if (onSuggestionSelect) onSuggestionSelect(item);
    else if (typeof window !== "undefined") window.location.assign(item.href);
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const picked = expanded && active >= 0 ? items[active] : undefined;
    if (picked) return choose(picked);
    close();
    onSearch?.(current);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!suggest) return;
    if (e.key === "ArrowDown" && total > 0) {
      e.preventDefault();
      setOpen(true);
      setActive((a) => (a + 1 >= total ? 0 : a + 1));
    } else if (e.key === "ArrowUp" && total > 0) {
      e.preventDefault();
      setOpen(true);
      setActive((a) => (a <= 0 ? total - 1 : a - 1));
    } else if (e.key === "Escape" && showPanel) {
      e.preventDefault();
      close();
    }
  };

  // Group neighbours that share a heading, keeping each item's place in the whole list for the arrow keys.
  const groups: { heading: string | undefined; entries: { item: SearchSuggestion; index: number }[] }[] = [];
  items.forEach((item, index) => {
    const last = groups[groups.length - 1];
    if (last && last.heading === item.group) last.entries.push({ item, index });
    else groups.push({ heading: item.group, entries: [{ item, index }] });
  });
  const status = !ready ? "" : suggestionsLoading ? text.loading : items.length > 0 ? text.count(items.length) : text.empty;

  return (
    <form
      role="search"
      aria-label={label}
      className={cx("np-search", size === "large" && "np-search--large", suggest && "np-search--suggest", className)}
      onSubmit={submit}
      onFocus={suggest ? () => setOpen(true) : undefined}
      onBlur={
        suggest
          ? (e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) close();
            }
          : undefined
      }
    >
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
        autoComplete={suggest ? "off" : undefined}
        onChange={(e) => set(e.target.value)}
        onKeyDown={onKeyDown}
        {...(suggest
          ? {
              role: "combobox",
              "aria-autocomplete": "list" as const,
              "aria-expanded": expanded,
              "aria-controls": expanded ? listId : undefined,
              "aria-activedescendant": expanded && active >= 0 ? optionId(active) : undefined,
            }
          : {})}
      />
      {current ? (
        <button type="button" className="np-search__clear" aria-label={clearLabel} onClick={() => set("")}>
          <X aria-hidden="true" />
        </button>
      ) : null}
      {suggest ? (
        <span className="np-sr-only" role="status">
          {status}
        </span>
      ) : null}
      {showPanel ? (
        <div className="np-suggest">
          {/* The mouse goes down on an option before the field loses focus, so keep focus where it is and let the click land. */}
          {total > 0 ? (
          <ul role="listbox" id={listId} aria-label={text.suggestions} className="np-suggest__list" onMouseDown={(e) => e.preventDefault()}>
            {groups.map((group, g) => (
              <li role="presentation" key={`${g}-${group.heading ?? ""}`}>
                <ul role="group" {...(group.heading ? { "aria-label": group.heading } : {})} className="np-suggest__group">
                  {group.heading ? (
                    <li role="presentation" aria-hidden="true" className="np-suggest__heading">
                      {group.heading}
                    </li>
                  ) : null}
                  {group.entries.map(({ item, index }) => (
                    <li
                      key={item.id}
                      role="option"
                      id={optionId(index)}
                      aria-selected={active === index}
                      data-active={active === index ? "" : undefined}
                      className="np-suggest__option np-suggest__link"
                      onClick={() => choose(item)}
                    >
                      {item.image ? <img className="np-suggest__image" src={item.image} alt="" loading="lazy" /> : null}
                      <span className="np-suggest__text">
                        <span className="np-suggest__label">{item.label}</span>
                        {item.description ? <span className="np-suggest__description">{item.description}</span> : null}
                      </span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
            {seeAll ? (
              <li
                role="option"
                id={optionId(items.length)}
                aria-selected={active === items.length}
                data-active={active === items.length ? "" : undefined}
                className="np-suggest__option np-suggest__all"
                onClick={() => {
                  close();
                  onSearch?.(current);
                }}
              >
                <Search aria-hidden="true" className="np-suggest__all-icon" />
                {text.seeAll(typed)}
              </li>
            ) : null}
          </ul>
          ) : null}
          {suggestionsLoading && items.length === 0 ? (
            <p className="np-suggest__note">{text.loading}</p>
          ) : !suggestionsLoading && items.length === 0 ? (
            <p className="np-suggest__note">{text.empty}</p>
          ) : null}
        </div>
      ) : null}
    </form>
  );
}
