import { View } from "react-native";
import { SvgXml } from "react-native-svg";
import { GOOGLE_MAPS_XML } from "./brand-data.js";
import { size } from "./core.js";


export interface GoogleMapsMarkProps {
  /** Height in points. Default is one icon step. */
  height?: number | undefined;
  /** What screen readers announce. */
  label?: string | undefined;
}

/** Google's own Maps icon. A third-party brand mark: it keeps Google's colours in light and dark. For a button that opens Google Maps. */
export function GoogleMapsMark({ height = size.icon, label = "Google Maps" }: GoogleMapsMarkProps) {
  const width = (92.3 / 132.3) * height;
  return (
    <View role="img" aria-label={label}>
      <SvgXml xml={GOOGLE_MAPS_XML} width={width} height={height} />
    </View>
  );
}
