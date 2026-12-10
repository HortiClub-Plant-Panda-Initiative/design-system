import { useId } from "react";
import { Button } from "./button.js";
import { Radio, RadioGroup, Switch } from "./choice.js";
import { cx } from "./cx.js";

export interface SortOption {
  value: string;
  label: string;
}

export interface FilterSidebarProps {
  /** Heading of the whole panel. */
  title?: string | undefined;
  sort: { options: SortOption[]; value: string; onChange: (value: string) => void; label?: string | undefined };
  /** Lowest rating to show. 0 means any. */
  minRating?: { value: number; onChange: (value: number) => void; options?: number[] | undefined; label?: string | undefined } | undefined;
  openNow?: { value: boolean; onChange: (value: boolean) => void; label?: string | undefined } | undefined;
  /** Called by the clear button, which shows only while a rating or open now is set. */
  onClear?: (() => void) | undefined;
  clearLabel?: string | undefined;
  className?: string | undefined;
}

/** The filter panel beside the nursery list: how to sort, the lowest rating and whether to show only open nurseries. */
export function FilterSidebar({ title = "Filters", sort, minRating, openNow, onClear, clearLabel = "Clear filters", className }: FilterSidebarProps) {
  const id = useId();
  const filtered = (minRating?.value ?? 0) > 0 || openNow?.value === true;
  const ratingOptions = minRating?.options ?? [0, 4, 4.5];
  return (
    <aside aria-label={title} className={cx("np-filters", className)}>
      <h2 className="np-filters__title">{title}</h2>
      <div className="np-filters__group">
        <p className="np-filters__legend" id={`${id}-sort`}>
          {sort.label ?? "Sort by"}
        </p>
        <RadioGroup aria-labelledby={`${id}-sort`} value={sort.value} onValueChange={sort.onChange}>
          {sort.options.map((o) => (
            <Radio key={o.value} value={o.value} label={o.label} />
          ))}
        </RadioGroup>
      </div>
      {minRating ? (
        <div className="np-filters__group">
          <p className="np-filters__legend" id={`${id}-rating`}>
            {minRating.label ?? "Rating"}
          </p>
          <RadioGroup aria-labelledby={`${id}-rating`} value={String(minRating.value)} onValueChange={(v) => minRating.onChange(Number(v))}>
            {ratingOptions.map((n) => (
              <Radio key={n} value={String(n)} label={n === 0 ? "Any rating" : `${n.toFixed(1)} and up`} />
            ))}
          </RadioGroup>
        </div>
      ) : null}
      {openNow ? (
        <div className="np-filters__group">
          <Switch label={openNow.label ?? "Open now"} checked={openNow.value} onCheckedChange={openNow.onChange} />
        </div>
      ) : null}
      {onClear && filtered ? (
        <Button variant="secondary" onClick={onClear}>
          {clearLabel}
        </Button>
      ) : null}
    </aside>
  );
}
