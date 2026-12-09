import { Bike, House, MapPin, Store, LocateFixed } from "lucide-react-native";
import type { ReactNode } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import { Button } from "./button.js";
import { border, radius, size, space, sticker, themes } from "./core.js";
import { Icon } from "./icon.js";
import { Spinner } from "./display.js";
import { Text } from "./text.js";
import { useNpTheme } from "./theme.js";

export type MarkerKind = "pin" | "rider" | "home" | "nursery";
const MARKER_ICON = { pin: MapPin, rider: Bike, home: House, nursery: Store } as const;

export interface MapMarkerProps {
  kind?: MarkerKind | undefined;
  /** What the marker stands for, read out by screen readers. Leave empty when the screen already says it. */
  label?: string | undefined;
  /** The pin lifts while the map is being dragged and drops when it stops. */
  lifted?: boolean | undefined;
}

/** A marker for the map: a location pin, the rider, the customer's home or a nursery. Place it with your map library. */
export function MapMarker({ kind = "pin", label, lifted = false }: MapMarkerProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const fill = kind === "rider" ? "action" : kind === "pin" ? "warm" : "accent";
  const ink = kind === "rider" ? "inverse" : "default";
  return (
    <View {...(label ? { role: "img" as const, "aria-label": label } : { "aria-hidden": true })} style={{ alignItems: "center", transform: [{ translateY: lifted ? -space["3"] : 0 }] }}>
      <View style={{ width: size.control, height: size.control, alignItems: "center", justifyContent: "center", ...sticker(theme.name, { radius: "round", shadow: "none", fill }) }}>
        <Icon icon={MARKER_ICON[kind]} tone={ink} />
      </View>
      <View style={{ width: space["2"], height: space["1"], marginTop: space["1"], borderRadius: radius.round, backgroundColor: c.fg, opacity: lifted ? 0.2 : 0.4 }} />
    </View>
  );
}

export interface MapFrameProps {
  /** The map from the app's map library. It fills the frame. */
  children?: ReactNode;
  /** Shapes drawn on top of the map, such as MapMarker. */
  overlay?: ReactNode;
  /** The pin stays in the middle and the map moves under it. */
  centerPin?: boolean | undefined;
  lifted?: boolean | undefined;
  /** Name for screen readers. */
  label?: string | undefined;
  /** Height of the frame. Default is the full width at 4:3, so leave out unless the screen needs another shape. */
  height?: number | undefined;
  style?: StyleProp<ViewStyle>;
}

/** The sticker frame around a map. It does not draw the map: the app plugs one in, so the design system stays free of a map vendor. */
export function MapFrame({ children, overlay, centerPin = false, lifted, label = "Map", height, style }: MapFrameProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  return (
    <View
      role="group"
      aria-label={label}
      style={[{ overflow: "hidden", backgroundColor: c.surface2, ...(height ? { height } : { aspectRatio: 4 / 3 }), ...sticker(theme.name, { radius: "card", shadow: "md", fill: "surface2" }) }, style]}
    >
      <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}>{children}</View>
      {centerPin ? (
        <View pointerEvents="none" style={{ position: "absolute", top: "50%", left: "50%", transform: [{ translateX: -size.control / 2 }, { translateY: -size.control - space["2"] }] }}>
          <MapMarker kind="pin" lifted={lifted} />
        </View>
      ) : null}
      {overlay ? (
        <View pointerEvents="box-none" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}>
          {overlay}
        </View>
      ) : null}
    </View>
  );
}

export interface AddressPanelProps {
  /** True while the person drags the map. */
  moving?: boolean | undefined;
  /** The address under the pin. Show a short line, never more than the person needs. */
  address?: { line: string; area?: string | undefined } | undefined;
  onUseLocation?: (() => void) | undefined;
  onConfirm: () => void;
  /** Extra fields under the address, such as house number and a note for the rider. */
  children?: ReactNode;
  confirming?: boolean | undefined;
  labels?: { deliverTo?: string; useLocation?: string; confirm?: string; finding?: string };
}

/**
 * The card under the map in the address picker (decisions 35B and 33): the address under the pin, extra fields, and the buttons.
 * Put it beneath a MapFrame with centerPin; the confirm key stays off until the map stops moving and has an address.
 */
export function AddressPanel({ moving, address, onUseLocation, onConfirm, children, confirming, labels }: AddressPanelProps) {
  const theme = useNpTheme();
  const text = { deliverTo: "Deliver to", useLocation: "Use my location", confirm: "Confirm location", finding: "Finding the address", ...labels };
  const cannotConfirm = !!moving || !address || !!confirming;
  return (
    <View style={{ gap: space["3"], padding: space["4"], ...sticker(theme.name, { radius: "card", shadow: "md" }) }}>
      <Text variant="small" tone="muted">
        {text.deliverTo}
      </Text>
      <View accessible accessibilityLiveRegion="polite" aria-live="polite" style={{ minHeight: size.row - space["2"], justifyContent: "center", gap: space["1"] }}>
        {moving || !address ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: space["2"] }}>
            <Spinner size="sm" label={text.finding} />
            <Text tone="muted">{text.finding}</Text>
          </View>
        ) : (
          <>
            <Text variant="h3">{address.line}</Text>
            {address.area ? <Text tone="muted">{address.area}</Text> : null}
          </>
        )}
      </View>
      {children}
      <View style={{ gap: space["3"] }}>
        <Button variant="primary" block disabled={cannotConfirm} onPress={onConfirm}>
          {text.confirm}
        </Button>
        {onUseLocation ? (
          <Button variant="secondary" block onPress={onUseLocation}>
            <Icon icon={LocateFixed} />
            <Text variant="label">{text.useLocation}</Text>
          </Button>
        ) : null}
      </View>
    </View>
  );
}
