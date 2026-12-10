import { Bike, House, LocateFixed, MapPin, Store } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "./button.js";
import { cx } from "./cx.js";

export type MarkerKind = "pin" | "rider" | "home" | "nursery";

const MARKER_ICON: Record<MarkerKind, ReactNode> = {
  pin: <MapPin aria-hidden="true" />,
  rider: <Bike aria-hidden="true" />,
  home: <House aria-hidden="true" />,
  nursery: <Store aria-hidden="true" />,
};

export interface MapMarkerProps {
  kind?: MarkerKind | undefined;
  /** What the marker stands for, read out by screen readers. Leave empty when the page already says it. */
  label?: string | undefined;
  /** The pin lifts while the map is being dragged and drops when it stops. */
  lifted?: boolean | undefined;
  className?: string | undefined;
}

/** A marker for the map: a location pin, the rider, the customer's home or a nursery. Place it with your map library or by position. */
export function MapMarker({ kind = "pin", label, lifted = false, className }: MapMarkerProps) {
  return (
    <span className={cx("np-marker", `np-marker--${kind}`, lifted && "np-marker--lifted", className)} {...(label ? { role: "img", "aria-label": label } : {})}>
      <span className="np-marker__body">{MARKER_ICON[kind]}</span>
      <span className="np-marker__shadow" aria-hidden="true" />
    </span>
  );
}

export interface MapFrameProps {
  /** The map itself, from whichever map library the app uses. It fills the frame. */
  children?: ReactNode;
  /** Shapes drawn on top of the map, such as MapMarker. */
  overlay?: ReactNode;
  /** The pin stays in the middle and the map moves under it. */
  centerPin?: boolean | undefined;
  lifted?: boolean | undefined;
  /** Name for screen readers. */
  label?: string | undefined;
  className?: string | undefined;
}

/** The sticker frame around a map. It does not draw the map: the app plugs one in, so the design system stays free of a map vendor. */
export function MapFrame({ children, overlay, centerPin = false, lifted, label = "Map", className }: MapFrameProps) {
  return (
    <div className={cx("np-map", className)} role="group" aria-label={label}>
      <div className="np-map__surface">{children}</div>
      {centerPin ? (
        <div className="np-map__center">
          <MapMarker kind="pin" lifted={lifted} />
        </div>
      ) : null}
      {overlay ? <div className="np-map__overlay">{overlay}</div> : null}
    </div>
  );
}

export interface PlotPoint {
  id: string;
  kind: MarkerKind;
  /** Read out by screen readers, for example "Green Corner Nursery" or "Your rider". */
  label: string;
  /** Distance from the left edge of the frame, 0 to 100. */
  x: number;
  /** Distance from the top edge of the frame, 0 to 100. */
  y: number;
}

export interface MapPlotProps {
  points: PlotPoint[];
  /** The ids of the points a dotted line runs through, in order, for example the nursery, the rider and the home. */
  route?: string[] | undefined;
  /** Name for screen readers. */
  label?: string | undefined;
  className?: string | undefined;
}

const GRID = "M10 0V100M20 0V100M30 0V100M40 0V100M50 0V100M60 0V100M70 0V100M80 0V100M90 0V100M0 10H100M0 20H100M0 30H100M0 40H100M0 50H100M0 60H100M0 70H100M0 80H100M0 90H100";

/** A map without a map library: markers on a quiet grid with a dotted route. It shows how places lie against each other, not streets, so use it when the app has positions but no map provider. Say what the picture means in text beside it. */
export function MapPlot({ points, route, label = "Route", className }: MapPlotProps) {
  const byId = new Map(points.map((point) => [point.id, point]));
  const path = (route ?? []).map((id) => byId.get(id)).filter((point): point is PlotPoint => point !== undefined);
  return (
    <MapFrame
      label={label}
      className={cx("np-plot", className)}
      overlay={points.map((point) => (
        <span key={point.id} className="np-plot__point" style={{ left: `${point.x}%`, top: `${point.y}%` }}>
          <MapMarker kind={point.kind} label={point.label} />
        </span>
      ))}
    >
      <svg className="np-plot__surface" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path className="np-plot__grid" d={GRID} />
        {path.length > 1 ? <polyline className="np-plot__route" points={path.map((point) => `${point.x},${point.y}`).join(" ")} /> : null}
      </svg>
    </MapFrame>
  );
}

export interface AddressPickerProps {
  /** The map from the app's map library. */
  map: ReactNode;
  /** True while the person drags the map. */
  moving?: boolean | undefined;
  /** The address under the pin. Show a short line, never more than the person needs. */
  address?: { line: string; area?: string | undefined } | undefined;
  /** Search field above the map, usually a SearchBar. */
  search?: ReactNode;
  onUseLocation?: (() => void) | undefined;
  onConfirm: () => void;
  /** Extra fields under the address, such as house number and a note for the rider. */
  children?: ReactNode;
  confirming?: boolean | undefined;
  labels?: { deliverTo?: string; useLocation?: string; confirm?: string; finding?: string; mapLabel?: string };
  className?: string | undefined;
}

/** Choose where the order goes: search, move the map under the pin, check the address, confirm. The map is plugged in, so the picker works with any provider. */
export function AddressPicker({ map, moving, address, search, onUseLocation, onConfirm, children, confirming, labels, className }: AddressPickerProps) {
  const text = { deliverTo: "Deliver to", useLocation: "Use my location", confirm: "Confirm location", finding: "Finding the address", mapLabel: "Map. Move it to place the pin.", ...labels };
  return (
    <div className={cx("np-address", className)}>
      {search ? <div className="np-address__search">{search}</div> : null}
      <MapFrame centerPin lifted={moving} label={text.mapLabel} className="np-address__map">
        {map}
      </MapFrame>
      <div className="np-address__panel">
        <p className="np-address__label">{text.deliverTo}</p>
        <div className="np-address__line" aria-live="polite">
          {moving || !address ? (
            <span className="np-address__finding">{text.finding}</span>
          ) : (
            <>
              <span className="np-address__street">{address.line}</span>
              {address.area ? <span className="np-address__area">{address.area}</span> : null}
            </>
          )}
        </div>
        {children}
        <div className="np-address__actions">
          {onUseLocation ? (
            <Button variant="secondary" onClick={onUseLocation}>
              <LocateFixed aria-hidden="true" />
              {text.useLocation}
            </Button>
          ) : null}
          <Button onClick={onConfirm} disabled={moving || !address} loading={confirming}>
            {text.confirm}
          </Button>
        </div>
      </div>
    </div>
  );
}
