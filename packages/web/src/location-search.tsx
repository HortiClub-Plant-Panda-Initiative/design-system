import { MapPin, X } from "lucide-react";
import { useId, useState, type KeyboardEvent } from "react";
import { cx } from "./cx.js";

export interface LocationSuggestion {
  id: string;
  /** The place, for example "Gulberg". */
  label: string;
  /** The city or street line under it. */
  description?: string | undefined;
}

export interface LocationSearchProps {
  value?: string | undefined;
  defaultValue?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
  /** What to show under the box. The app fetches these as the person types. */
  suggestions: LocationSuggestion[];
  /** True while suggestions for the typed text are on their way. */
  loading?: boolean | undefined;
  onSelect: (suggestion: LocationSuggestion) => void;
  /** Fewest typed characters before suggestions show. Default 2. */
  minLength?: number | undefined;
  label?: string | undefined;
  placeholder?: string | undefined;
  clearLabel?: string | undefined;
  autoFocus?: boolean | undefined;
  id?: string | undefined;
  className?: string | undefined;
  labels?: { suggestions?: string; loading?: string; empty?: string; count?: (n: number) => string } | undefined;
}

/** The address search box (delivery location). Typing lists places; arrow keys and Enter, or a tap, choose one. */
export function LocationSearch({
  value,
  defaultValue = "",
  onValueChange,
  suggestions,
  loading = false,
  onSelect,
  minLength = 2,
  label = "Search for your address",
  placeholder = "Search for your address",
  clearLabel = "Clear address",
  autoFocus,
  id,
  className,
  labels,
}: LocationSearchProps) {
  const [inner, setInner] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const listId = useId();
  const current = value ?? inner;
  const text = {
    suggestions: "Places",
    loading: "Searching",
    empty: "No places found. Check the spelling or drop a pin on the map.",
    count: (n: number) => (n === 1 ? "1 place" : `${n} places`),
    ...labels,
  };
  const ready = current.trim().length >= minLength;
  const items = ready ? suggestions : [];
  const showPanel = ready && open;
  const expanded = showPanel && items.length > 0;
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
  const choose = (item: LocationSuggestion) => {
    close();
    onSelect(item);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const n = items.length;
    if (e.key === "ArrowDown" && n > 0) {
      e.preventDefault();
      setOpen(true);
      setActive((a) => (a + 1 >= n ? 0 : a + 1));
    } else if (e.key === "ArrowUp" && n > 0) {
      e.preventDefault();
      setOpen(true);
      setActive((a) => (a <= 0 ? n - 1 : a - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const picked = expanded && active >= 0 ? items[active] : undefined;
      if (picked) choose(picked);
    } else if (e.key === "Escape" && showPanel) {
      e.preventDefault();
      close();
    }
  };
  const status = !ready ? "" : loading ? text.loading : items.length > 0 ? text.count(items.length) : text.empty;

  return (
    <div
      className={cx("np-search", "np-search--suggest", "np-location-search", className)}
      onFocus={() => setOpen(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
    >
      <MapPin aria-hidden="true" className="np-search__icon" />
      <input
        id={id}
        type="text"
        className="np-search__input"
        aria-label={label}
        placeholder={placeholder}
        value={current}
        autoFocus={autoFocus}
        autoComplete="off"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={expanded}
        aria-controls={expanded ? listId : undefined}
        aria-activedescendant={expanded && active >= 0 ? optionId(active) : undefined}
        onChange={(e) => set(e.target.value)}
        onKeyDown={onKeyDown}
      />
      {current ? (
        <button type="button" className="np-search__clear" aria-label={clearLabel} onClick={() => set("")}>
          <X aria-hidden="true" />
        </button>
      ) : null}
      <span className="np-sr-only" role="status">
        {status}
      </span>
      {showPanel ? (
        <div className="np-suggest">
          {items.length > 0 ? (
            <ul role="listbox" id={listId} aria-label={text.suggestions} className="np-suggest__list" onMouseDown={(e) => e.preventDefault()}>
              {items.map((item, index) => (
                <li
                  key={item.id}
                  role="option"
                  id={optionId(index)}
                  aria-selected={active === index}
                  data-active={active === index ? "" : undefined}
                  className="np-suggest__option np-suggest__link"
                  onClick={() => choose(item)}
                >
                  <MapPin aria-hidden="true" className="np-suggest__all-icon" />
                  <span className="np-suggest__text">
                    <span className="np-suggest__label">{item.label}</span>
                    {item.description ? <span className="np-suggest__description">{item.description}</span> : null}
                  </span>
                </li>
              ))}
            </ul>
          ) : loading ? (
            <p className="np-suggest__note" aria-hidden="true">
              {text.loading}
            </p>
          ) : (
            <p className="np-suggest__note" aria-hidden="true">
              {text.empty}
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}
