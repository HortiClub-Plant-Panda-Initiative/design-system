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
