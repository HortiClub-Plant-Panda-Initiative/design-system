import { ChevronDown, ChevronUp, X } from "lucide-react";
import { useId, useMemo, useState, type MouseEvent, type ReactNode } from "react";
import { Button } from "./button.js";
import { Checkbox } from "./choice.js";
import { cx } from "./cx.js";
import { Skeleton } from "./loading.js";

export type SortDirection = "ascending" | "descending";
export interface TableSort {
  column: string;
  direction: SortDirection;
}

export interface DataTableColumn<T> {
  id: string;
  /** The column title. Also the name screen readers hear for the sort button. */
  header: string;
  cell: (row: T) => ReactNode;
  /** Makes the column sortable. Return a number or text for the row. */
  sortValue?: ((row: T) => string | number) | undefined;
  /** Numbers and prices line up on the right. */
  align?: "start" | "end" | undefined;
  /** Leave this column out on phones. */
  hideOnPhone?: boolean | undefined;
  /** Long text breaks onto more lines instead of running past the cell. */
  wrap?: boolean | undefined;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  rowId: (row: T) => string;
  /** What the table lists, for example "Orders". Screen readers hear it as the table's name. */
  caption: string;
  /** Show the caption above the table instead of keeping it for screen readers only. */
  captionVisible?: boolean | undefined;
  sort?: TableSort | null | undefined;
  defaultSort?: TableSort | null | undefined;
  onSortChange?: ((sort: TableSort) => void) | undefined;
  /** The page sorts the rows itself, for example on the server. The table then only shows the arrows. */
  manualSort?: boolean | undefined;
  /** Adds a check box on every row and one in the header to select them all. */
  selectable?: boolean | undefined;
  selected?: string[] | undefined;
  defaultSelected?: string[] | undefined;
  onSelectedChange?: ((ids: string[]) => void) | undefined;
  /** Names a row for its check box, for example "Order NP-1042". */
  rowLabel?: ((row: T) => string) | undefined;
  /** Buttons that act on the selected rows. They appear in the bar above the table. */
  bulkActions?: ReactNode | ((ids: string[]) => ReactNode);
  /** Makes the whole row clickable, for example to open it. Keep a link in the row too, so the keyboard and screen readers can reach it. Clicks on links, buttons and fields inside the row do not count. */
  onRowClick?: ((row: T) => void) | undefined;
  /** What to show when there are no rows. */
  empty?: ReactNode;
  loading?: boolean | undefined;
  /** What a table does on a phone: "scroll" keeps the table and scrolls it sideways (default), "cards" turns each row into a card with the column name beside each value. */
  phoneLayout?: "scroll" | "cards" | undefined;
  /** How many placeholder rows to show while loading. */
  loadingRows?: number | undefined;
  labels?: {
    selectAll?: string;
    selectRow?: string;
    selectedCount?: (n: number) => string;
    clear?: string;
    sortedBy?: (column: string, direction: SortDirection) => string;
  };
  className?: string | undefined;
}

const compare = (a: string | number, b: string | number) => (typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" }));

/** The table for vendor and admin pages (decision 38A): 52 px rows, a header band, a sticker frame, sortable columns, row selection with a bulk action bar. */
export function DataTable<T>({
  columns,
  rows,
  rowId,
  caption,
  captionVisible = false,
  sort: sortProp,
  defaultSort = null,
  onSortChange,
  manualSort = false,
  selectable = false,
  selected: selectedProp,
  defaultSelected = [],
  onSelectedChange,
  rowLabel,
  bulkActions,
  onRowClick,
  empty,
  loading = false,
  phoneLayout = "scroll",
  loadingRows = 5,
  labels,
  className,
}: DataTableProps<T>) {
  const text = {
    selectAll: "Select all rows",
    selectRow: "Select",
    selectedCount: (n: number) => `${n} selected`,
    clear: "Clear selection",
    sortedBy: (c: string, d: SortDirection) => `Sorted by ${c}, ${d}`,
    ...labels,
  };
  const id = useId();
  const [innerSort, setInnerSort] = useState<TableSort | null>(defaultSort);
  const sort = sortProp !== undefined ? sortProp : innerSort;
  const [innerSelected, setInnerSelected] = useState<string[]>(defaultSelected);
  const selected = selectedProp ?? innerSelected;

  const shown = useMemo(() => {
    if (manualSort || !sort) return rows;
    const column = columns.find((c) => c.id === sort.column);
    const value = column?.sortValue;
    if (!value) return rows;
    const factor = sort.direction === "ascending" ? 1 : -1;
    return [...rows].sort((a, b) => factor * compare(value(a), value(b)));
  }, [rows, columns, sort, manualSort]);

  const setSort = (column: string) => {
    const next: TableSort = { column, direction: sort?.column === column && sort.direction === "ascending" ? "descending" : "ascending" };
    if (sortProp === undefined) setInnerSort(next);
    onSortChange?.(next);
  };
  const setSelected = (ids: string[]) => {
    if (selectedProp === undefined) setInnerSelected(ids);
    onSelectedChange?.(ids);
  };

  const visibleIds = shown.map(rowId);
  const chosen = selected.filter((s) => visibleIds.includes(s));
  const all = visibleIds.length > 0 && chosen.length === visibleIds.length;
  const toggleRow = (rid: string, on: boolean) => setSelected(on ? [...selected, rid] : selected.filter((s) => s !== rid));
  const columnCount = columns.length + (selectable ? 1 : 0);
  const cellClass = (c: DataTableColumn<T>) => cx("np-table__cell", c.align === "end" && "np-table__cell--end", c.hideOnPhone && "np-table__cell--phone-hidden", c.wrap && "np-table__cell--wrap");
  const sortedColumn = sort ? columns.find((c) => c.id === sort.column) : undefined;

  return (
    <div className={cx("np-table", phoneLayout === "cards" && "np-table--cards", className)}>
      {selectable && bulkActions && chosen.length > 0 ? (
        <div className="np-table__bulk">
          <span className="np-table__bulk-count">{text.selectedCount(chosen.length)}</span>
          <div className="np-table__bulk-actions">{typeof bulkActions === "function" ? bulkActions(chosen) : bulkActions}</div>
          <Button variant="secondary" onClick={() => setSelected(selected.filter((s) => !visibleIds.includes(s)))}>
            <X aria-hidden="true" />
            {text.clear}
          </Button>
        </div>
      ) : null}
      <div className="np-table__frame">
        <div className="np-table__scroll" role="region" aria-label={caption} tabIndex={0}>
          <table className="np-table__table" aria-busy={loading || undefined}>
            <caption className={captionVisible ? "np-table__caption" : "np-sr-only"}>{caption}</caption>
            <thead>
              <tr>
                {selectable ? (
                  <th scope="col" className="np-table__cell np-table__cell--check">
                    <Checkbox
                      label={<span className="np-sr-only">{text.selectAll}</span>}
                      checked={all ? true : chosen.length > 0 ? "indeterminate" : false}
                      disabled={loading || visibleIds.length === 0}
                      onCheckedChange={(on) => setSelected(on === true ? [...new Set([...selected, ...visibleIds])] : selected.filter((s) => !visibleIds.includes(s)))}
                    />
                  </th>
                ) : null}
                {columns.map((c) => {
                  const active = sort?.column === c.id ? sort.direction : undefined;
                  return (
                    <th key={c.id} scope="col" className={cx(cellClass(c), "np-table__head")} {...(c.sortValue ? { "aria-sort": active ?? "none" } : {})}>
                      {c.sortValue ? (
                        <button type="button" className="np-table__sort np-ring" onClick={() => setSort(c.id)}>
                          {c.header}
                          <span className="np-table__arrows" aria-hidden="true" data-direction={active}>
                            <ChevronUp />
                            <ChevronDown />
                          </span>
                        </button>
                      ) : (
                        c.header
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {loading
                ? Array.from({ length: loadingRows }, (_, i) => (
                    <tr key={i} className="np-table__row">
                      {Array.from({ length: columnCount }, (_, j) => (
                        <td key={j} className="np-table__cell">
                          <Skeleton shape="text" />
                        </td>
                      ))}
                    </tr>
                  ))
                : shown.map((row) => {
                    const rid = rowId(row);
                    const isOn = selected.includes(rid);
                    return (
                      <tr
                        key={rid}
                        className="np-table__row"
                        {...(isOn ? { "data-selected": "" } : {})}
                        {...(onRowClick
                          ? {
                              "data-clickable": "",
                              onClick: (event: MouseEvent<HTMLTableRowElement>) => {
                                if ((event.target as HTMLElement).closest("a, button, input, select, textarea, label, [role='button'], [role='checkbox']")) return;
                                onRowClick(row);
                              },
                            }
                          : {})}
                      >
                        {selectable ? (
                          <td className="np-table__cell np-table__cell--check">
                            <Checkbox
                              label={<span className="np-sr-only">{rowLabel ? `${text.selectRow} ${rowLabel(row)}` : text.selectRow}</span>}
                              checked={isOn}
                              onCheckedChange={(on) => toggleRow(rid, on === true)}
                            />
                          </td>
                        ) : null}
                        {columns.map((c) => (
                          <td key={c.id} className={cellClass(c)} {...(phoneLayout === "cards" ? { "data-label": c.header } : {})}>
                            {c.cell(row)}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
              {!loading && shown.length === 0 && empty ? (
                <tr>
                  <td colSpan={columnCount} className="np-table__empty">
                    {empty}
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
      <span id={`${id}-live`} role="status" className="np-sr-only">
        {sortedColumn && sort ? text.sortedBy(sortedColumn.header, sort.direction) : ""}
      </span>
    </div>
  );
}

export interface TableToolbarProps {
  /** A SearchBar. */
  search?: ReactNode;
  /** Filter chips or selects. */
  filters?: ReactNode;
  /** Buttons on the right, such as Export. */
  actions?: ReactNode;
  className?: string | undefined;
}

/** The row above a table: search, filters and the page's actions. */
export function TableToolbar({ search, filters, actions, className }: TableToolbarProps) {
  return (
    <div className={cx("np-toolbar", className)}>
      {search ? <div className="np-toolbar__search">{search}</div> : null}
      {filters ? <div className="np-toolbar__filters">{filters}</div> : null}
      {actions ? <div className="np-toolbar__actions">{actions}</div> : null}
    </div>
  );
}

export type DeltaDirection = "up" | "down" | "flat";

export interface StatCardProps {
  /** What is measured, for example "Orders today". */
  label: string;
  /** The number, already formatted. Use Price-style formatting for money. */
  value: ReactNode;
  /** How it changed. The arrow and the words carry it, so colour never works alone. */
  delta?: { value: string; direction: DeltaDirection; /** For example "than last week". */ comparedTo?: string; /** Whether a rise is good news. Falling cancellations are good, so pass "down". Default "up". */ goodDirection?: "up" | "down" } | undefined;
  icon?: ReactNode;
  /** A small chart, such as a Sparkline. */
  chart?: ReactNode;
  className?: string | undefined;
}

/** One number that matters, with how it moved. */
export function StatCard({ label, value, delta, icon, chart, className }: StatCardProps) {
  const good = delta ? (delta.direction === "flat" ? undefined : delta.direction === (delta.goodDirection ?? "up")) : undefined;
  const spoken = delta ? `${delta.direction === "flat" ? "No change" : delta.direction === "up" ? "Up" : "Down"} ${delta.value}${delta.comparedTo ? ` ${delta.comparedTo}` : ""}` : "";
  return (
    <div className={cx("np-stat", className)}>
      <div className="np-stat__head">
        <p className="np-stat__label">{label}</p>
        {icon ? <span className="np-stat__icon">{icon}</span> : null}
      </div>
      <p className="np-stat__value">{value}</p>
      {delta ? (
        <p className="np-stat__delta" data-tone={good === undefined ? "flat" : good ? "good" : "bad"}>
          <span aria-hidden="true" className="np-stat__arrow">
            {delta.direction === "up" ? <ChevronUp /> : delta.direction === "down" ? <ChevronDown /> : null}
            {delta.value}
          </span>
          <span className="np-stat__compare" aria-hidden="true">
            {delta.comparedTo}
          </span>
          <span className="np-sr-only">{spoken}</span>
        </p>
      ) : null}
      {chart ? <div className="np-stat__chart">{chart}</div> : null}
    </div>
  );
}
