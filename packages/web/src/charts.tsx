import { tokens } from "@horticlub-plant-panda-initiative/tokens/native";
import { useCallback, useId, useState, type ReactNode } from "react";
import { Button } from "./button.js";
import { cx } from "./cx.js";

// Charts follow decision 39B: the brand green pair first, then the standard set from the third series on.
// Marks: bars up to 24 px thick with 4 px rounded tops, lines 2 px, end dots 8 px across with a 2 px ring in the surface colour,
// hairline grid. Text always wears the text colours, never the series colour.

export interface ChartSeries {
  /** What the series is, for example "This week". */
  label: string;
  /** One value per category, in the same order. */
  values: number[];
}

interface ChartBase {
  /** What the chart shows, for example "Orders per day". It is the visible heading and the name for screen readers. */
  title: string;
  /** One line under the title that says the period or the unit. */
  description?: string | undefined;
  /** The category names, left to right. */
  categories: string[];
  series: ChartSeries[];
  /** Writes a value for the axis, labels and tooltip. Default adds commas. Pass formatPrice for money. */
  formatValue?: ((value: number) => string) | undefined;
  height?: number | undefined;
  headingLevel?: 2 | 3 | 4 | undefined;
  labels?: { viewTable?: string; viewChart?: string; category?: string };
  className?: string | undefined;
}

const MAX_SERIES = 8;
const defaultFormat = (n: number) => n.toLocaleString("en-US");

const M = { top: tokens.space["4"], right: tokens.space["2"], bottom: tokens.space["6"] + tokens.space["1"], left: tokens.space["2"] } as const;
const BAR_MAX = tokens.space["6"];
const BAR_GAP = tokens.border.sticker;
const CORNER = tokens.space["1"];
const DOT = tokens.space["1"];
const RING = tokens.border.sticker;
const TICK_CHAR = 7;

/** Round tick values: 0 and a few clean steps up to just above the largest value. */
export function niceTicks(max: number, count = 5): number[] {
  if (!(max > 0)) return [0, 1];
  const raw = max / count;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= raw) ?? raw;
  const ticks: number[] = [];
  for (let v = 0; v < max + step * 0.999; v += step) ticks.push(Math.round(v * 1e6) / 1e6);
  return ticks.length > 1 ? ticks : [0, step];
}

/** Measures the element it is attached to. The element must belong to the component that calls the hook, so it is attached before the first measurement. */
function useWidth(fallback = 480): [number, (el: HTMLElement | null) => void | (() => void)] {
  const [width, setWidth] = useState(fallback);
  const ref = useCallback(
    (el: HTMLElement | null) => {
      if (!el) return;
      setWidth(el.clientWidth || fallback);
      if (typeof ResizeObserver === "undefined") return;
      const observer = new ResizeObserver((entries) => setWidth(Math.round(entries[0]?.contentRect.width ?? 0) || fallback));
      observer.observe(el);
      return () => observer.disconnect();
    },
    [fallback],
  );
  return [width, ref];
}

function Legend({ series }: { series: ChartSeries[] }) {
  return (
    <ul className="np-chart__legend">
      {series.map((s, i) => (
        <li key={s.label} className="np-chart__legend-item">
          <i className={cx("np-chart__swatch", `np-chart__series--${i + 1}`)} aria-hidden="true" />
          {s.label}
        </li>
      ))}
    </ul>
  );
}

interface TooltipState {
  /** Pixels from the left of the plot wrapper. */
  x: number;
  index: number;
}

function Tooltip({ state, categories, series, format, width }: { state: TooltipState; categories: string[]; series: ChartSeries[]; format: (n: number) => string; width: number }) {
  const flip = state.x > width / 2;
  return (
    <div className="np-chart__tooltip" style={{ left: state.x, transform: flip ? "translateX(calc(-100% - var(--np-space-3)))" : "translateX(var(--np-space-3))" }} role="presentation">
      <p className="np-chart__tooltip-title">{categories[state.index]}</p>
      {series.map((s, i) => (
        <p key={s.label} className="np-chart__tooltip-row">
          <i className={cx("np-chart__swatch", `np-chart__series--${i + 1}`)} aria-hidden="true" />
          <span className="np-chart__tooltip-label">{s.label}</span>
          <span className="np-chart__tooltip-value">{format(s.values[state.index] ?? 0)}</span>
        </p>
      ))}
    </div>
  );
}

function ChartShell({
  title,
  description,
  categories,
  series,
  format,
  headingLevel = 3,
  labels,
  className,
  children,
}: ChartBase & { format: (n: number) => string; children: ReactNode }) {
  const [table, setTable] = useState(false);
  const id = useId();
  const Heading = `h${headingLevel}` as const;
  const text = { viewTable: "View as table", viewChart: "View as chart", category: "Category", ...labels };
  const capped = series.slice(0, MAX_SERIES);
  return (
    <figure className={cx("np-chart", className)} aria-labelledby={`${id}-title`}>
      <figcaption className="np-chart__head">
        <div className="np-chart__heading">
          <Heading id={`${id}-title`} className="np-chart__title">
            {title}
          </Heading>
          {description ? <p className="np-chart__description">{description}</p> : null}
        </div>
        <Button variant="secondary" onClick={() => setTable((t) => !t)} aria-pressed={table}>
          {table ? text.viewChart : text.viewTable}
        </Button>
      </figcaption>
      {capped.length > 1 ? <Legend series={capped} /> : null}
      {table ? (
        <div className="np-chart__table-wrap" role="region" aria-label={title} tabIndex={0}>
          <table className="np-chart__table">
            <caption className="np-sr-only">{title}</caption>
            <thead>
              <tr>
                <th scope="col">{text.category}</th>
                {capped.map((s) => (
                  <th key={s.label} scope="col" className="np-chart__num">
                    {s.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {categories.map((c, i) => (
                <tr key={`${i}-${c}`}>
                  <th scope="row">{c}</th>
                  {capped.map((s) => (
                    <td key={s.label} className="np-chart__num">
                      {format(s.values[i] ?? 0)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="np-chart__plot">{children}</div>
      )}
    </figure>
  );
}

const summary = (title: string, categories: string[], series: ChartSeries[], format: (n: number) => string) => {
  const peak = series.flatMap((s) => s.values.map((v, i) => ({ v, i, s })))
    .reduce<{ v: number; i: number; s: ChartSeries } | undefined>((best, cur) => (!best || cur.v > best.v ? cur : best), undefined);
  return `${title}. ${series.map((s) => s.label).join(" and ")} across ${categories.length} categories.${peak ? ` Highest: ${format(peak.v)}, ${peak.s.label}, ${categories[peak.i]}.` : ""} Use View as table for every value.`;
};

export interface BarChartProps extends ChartBase {}

/** Columns for comparing amounts (decision 39B colours). Up to 24 px thick, rounded at the top, square on the baseline. Only the tallest column carries a number; hover shows the rest, and the table view lists every value. */
export function BarChart(props: BarChartProps) {
  const format = props.formatValue ?? defaultFormat;
  const series = props.series.slice(0, MAX_SERIES);
  return (
    <ChartShell {...props} series={series} format={format}>
      <BarPlot {...props} series={series} format={format} />
    </ChartShell>
  );
}

function BarPlot({ categories, series, format, height = 240, title }: { categories: string[]; series: ChartSeries[]; format: (n: number) => string; height?: number | undefined; title: string }) {
  const [width, measure] = useWidth();
  const [hover, setHover] = useState<TooltipState | null>(null);
  const max = Math.max(0, ...series.flatMap((s) => s.values));
  const ticks = niceTicks(max);
  const top = ticks[ticks.length - 1] ?? 1;
  const left = M.left + Math.max(...ticks.map((t) => format(t).length)) * TICK_CHAR + tokens.space["2"];
  const pw = Math.max(width - left - M.right, 1);
  const ph = Math.max(height - M.top - M.bottom, 1);
  const n = Math.max(categories.length, 1);
  const slot = pw / n;
  const k = Math.max(series.length, 1);
  const bar = Math.min(BAR_MAX, Math.max((slot * 0.7 - (k - 1) * BAR_GAP) / k, 2));
  const group = bar * k + (k - 1) * BAR_GAP;
  const y = (v: number) => M.top + ph - (ph * v) / top;
  const labelEvery = Math.max(1, Math.ceil((Math.max(...categories.map((c) => c.length), 1) * TICK_CHAR * 1.3) / slot));
  const tallest = series.flatMap((s, si) => s.values.map((v, ci) => ({ v, si, ci }))).reduce<{ v: number; si: number; ci: number } | undefined>((b, c) => (!b || c.v > b.v ? c : b), undefined);

  return (
    <div ref={measure} className="np-chart__frame" onPointerLeave={() => setHover(null)}>
      <svg className="np-chart__svg" width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={summary(title, categories, series, format)}>
        {ticks.map((t) => (
          <g key={t}>
            <line className={t === 0 ? "np-chart__axis" : "np-chart__grid"} x1={left} x2={width - M.right} y1={y(t)} y2={y(t)} />
            <text className="np-chart__tick" x={left - tokens.space["2"]} y={y(t)} textAnchor="end" dominantBaseline="middle">
              {format(t)}
            </text>
          </g>
        ))}
        {categories.map((c, ci) => {
          const cx0 = left + slot * ci + slot / 2;
          return (
            <g key={`${ci}-${c}`}>
              {hover?.index === ci ? <rect className="np-chart__band" x={left + slot * ci} y={M.top} width={slot} height={ph} /> : null}
              {series.map((s, si) => {
                const v = s.values[ci] ?? 0;
                const h = Math.max(((ph * v) / top), 0);
                const x = cx0 - group / 2 + si * (bar + BAR_GAP);
                const r = Math.min(CORNER, bar / 2, h);
                const d = h <= 0 ? "" : `M${x} ${M.top + ph}V${y(v) + r}Q${x} ${y(v)} ${x + r} ${y(v)}H${x + bar - r}Q${x + bar} ${y(v)} ${x + bar} ${y(v) + r}V${M.top + ph}Z`;
                return d ? <path key={s.label} className={cx("np-chart__bar", `np-chart__series--${si + 1}`)} d={d} /> : null;
              })}
              {ci % labelEvery === 0 ? (
                <text className="np-chart__tick" x={cx0} y={M.top + ph + tokens.space["5"]} textAnchor="middle">
                  {c}
                </text>
              ) : null}
              <rect
                className="np-chart__hit"
                x={left + slot * ci}
                y={M.top}
                width={slot}
                height={ph}
                onPointerEnter={() => setHover({ x: cx0, index: ci })}
                onPointerMove={() => setHover({ x: cx0, index: ci })}
              />
            </g>
          );
        })}
        {tallest && tallest.v > 0 ? (
          <text
            className="np-chart__value"
            x={left + slot * tallest.ci + slot / 2 - group / 2 + tallest.si * (bar + BAR_GAP) + bar / 2}
            y={y(tallest.v) - tokens.space["2"]}
            textAnchor="middle"
          >
            {format(tallest.v)}
          </text>
        ) : null}
      </svg>
      {hover ? <Tooltip state={hover} categories={categories} series={series} format={format} width={width} /> : null}
    </div>
  );
}

export interface LineChartProps extends ChartBase {}

/** Lines for change over time. 2 px, with an 8 px dot and the value at the end of the line. Move across the chart to read each point. */
export function LineChart(props: LineChartProps) {
  const format = props.formatValue ?? defaultFormat;
  const series = props.series.slice(0, MAX_SERIES);
  return (
    <ChartShell {...props} series={series} format={format}>
      <LinePlot {...props} series={series} format={format} />
    </ChartShell>
  );
}

function LinePlot({ categories, series, format, height = 240, title }: { categories: string[]; series: ChartSeries[]; format: (n: number) => string; height?: number | undefined; title: string }) {
  const [width, measure] = useWidth();
  const [hover, setHover] = useState<TooltipState | null>(null);
  const max = Math.max(0, ...series.flatMap((s) => s.values));
  const ticks = niceTicks(max);
  const top = ticks[ticks.length - 1] ?? 1;
  const endLabelRoom = series.length === 1 ? Math.max(...series.map((s) => format(s.values[s.values.length - 1] ?? 0).length)) * TICK_CHAR + tokens.space["2"] : tokens.space["2"];
  const left = M.left + Math.max(...ticks.map((t) => format(t).length)) * TICK_CHAR + tokens.space["2"];
  const inset = DOT + RING;
  const pw = Math.max(width - left - Math.max(M.right, endLabelRoom) - inset * 2, 1);
  const ph = Math.max(height - M.top - M.bottom, 1);
  const n = categories.length;
  const x = (i: number) => left + inset + (n > 1 ? (pw * i) / (n - 1) : pw / 2);
  const y = (v: number) => M.top + ph - (ph * v) / top;
  const slot = n > 1 ? pw / (n - 1) : pw;
  const labelEvery = Math.max(1, Math.ceil((Math.max(...categories.map((c) => c.length), 1) * TICK_CHAR * 1.3) / slot));
  const path = (values: number[]) => values.map((v, i) => `${i === 0 ? "M" : "L"}${x(i)} ${y(v)}`).join("");
  const nearest = (clientX: number, box: DOMRect) => {
    const px = clientX - box.left;
    const i = n > 1 ? Math.round(((px - left - inset) / pw) * (n - 1)) : 0;
    return Math.min(Math.max(i, 0), n - 1);
  };

  return (
    <div ref={measure} className="np-chart__frame" onPointerLeave={() => setHover(null)}>
      <svg
        className="np-chart__svg"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={summary(title, categories, series, format)}
        onPointerMove={(e) => {
          const i = nearest(e.clientX, e.currentTarget.getBoundingClientRect());
          setHover({ x: x(i), index: i });
        }}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line className={t === 0 ? "np-chart__axis" : "np-chart__grid"} x1={left} x2={width - M.right} y1={y(t)} y2={y(t)} />
            <text className="np-chart__tick" x={left - tokens.space["2"]} y={y(t)} textAnchor="end" dominantBaseline="middle">
              {format(t)}
            </text>
          </g>
        ))}
        {categories.map((c, i) =>
          i % labelEvery === 0 ? (
            <text key={`${i}-${c}`} className="np-chart__tick" x={x(i)} y={M.top + ph + tokens.space["5"]} textAnchor="middle">
              {c}
            </text>
          ) : null,
        )}
        {series.length === 1 && series[0] && n > 1 ? (
          <path className="np-chart__area np-chart__series--1" d={`${path(series[0].values)}L${x(n - 1)} ${y(0)}L${x(0)} ${y(0)}Z`} />
        ) : null}
        {hover ? <line className="np-chart__grid np-chart__crosshair" x1={x(hover.index)} x2={x(hover.index)} y1={M.top} y2={M.top + ph} /> : null}
        {series.map((s, si) => (
          <path key={s.label} className={cx("np-chart__line", `np-chart__series--${si + 1}`)} d={path(s.values)} />
        ))}
        {series.map((s, si) => {
          const i = hover ? hover.index : n - 1;
          const v = s.values[i];
          if (v === undefined) return null;
          return <circle key={s.label} className={cx("np-chart__dot", `np-chart__series--${si + 1}`)} cx={x(i)} cy={y(v)} r={DOT} />;
        })}
        {series.length === 1 && series[0] && !hover ? (
          <text className="np-chart__value" x={x(n - 1) + DOT + tokens.space["2"]} y={y(series[0].values[n - 1] ?? 0)} dominantBaseline="middle">
            {format(series[0].values[n - 1] ?? 0)}
          </text>
        ) : null}
      </svg>
      {hover ? <Tooltip state={hover} categories={categories} series={series} format={format} width={width} /> : null}
    </div>
  );
}

export interface SparklineProps {
  /** Around twelve values, oldest first. */
  values: number[];
  /** What it shows, for example "Orders over the last 12 days". */
  label: string;
  className?: string | undefined;
}

/** A tiny trend line for a stat card (decision 39B): quiet grey, with the latest point in the brand green. Not interactive; the card's number and change carry the facts. */
export function Sparkline({ values, label, className }: SparklineProps) {
  const [width, measure] = useWidth(120);
  const height = tokens.space["8"];
  const pad = DOT + RING;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const x = (i: number) => pad + (values.length > 1 ? ((width - pad * 2) * i) / (values.length - 1) : (width - pad * 2) / 2);
  const y = (v: number) => pad + (height - pad * 2) * (1 - (v - min) / span);
  const d = values.map((v, i) => `${i === 0 ? "M" : "L"}${x(i)} ${y(v)}`).join("");
  const last = values[values.length - 1];
  return (
    <span ref={measure} className={cx("np-sparkline", className)}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>
        <path className="np-sparkline__line" d={d} />
        {last !== undefined ? <circle className="np-chart__dot np-chart__series--1" cx={x(values.length - 1)} cy={y(last)} r={DOT} /> : null}
      </svg>
    </span>
  );
}
