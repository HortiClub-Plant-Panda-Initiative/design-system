import { useState } from "react";
import { View, type LayoutChangeEvent } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { border, size, space, themes } from "./core.js";
import { useNpTheme } from "./theme.js";

export interface SparklineProps {
  /** Around twelve values, oldest first. */
  values: number[];
  /** What it shows, for example "Orders over the last 12 days". */
  label: string;
}

const DOT = space["1"];
const RING = border.sticker;
const FALLBACK_WIDTH = size.avatarLg * 2;

/** A tiny trend line for a stat card (decision 39B): quiet grey with the latest point in the brand green. Not interactive; the card's number and change carry the facts. */
export function Sparkline({ values, label }: SparklineProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const [width, setWidth] = useState(FALLBACK_WIDTH);
  const height = size.badge + space["1"];
  const pad = DOT + RING;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const x = (i: number) => pad + (values.length > 1 ? ((width - pad * 2) * i) / (values.length - 1) : (width - pad * 2) / 2);
  const y = (v: number) => pad + (height - pad * 2) * (1 - (v - min) / span);
  const d = values.map((v, i) => `${i === 0 ? "M" : "L"}${x(i)} ${y(v)}`).join("");
  const last = values[values.length - 1];
  return (
    <View role="img" aria-label={label} accessible accessibilityLabel={label} onLayout={(e: LayoutChangeEvent) => setWidth(Math.round(e.nativeEvent.layout.width) || FALLBACK_WIDTH)} style={{ alignSelf: "stretch", height }}>
      <Svg width={width} height={height}>
        <Path d={d} fill="none" stroke={c.fgSubtle} strokeWidth={border.sticker} strokeLinecap="round" strokeLinejoin="round" />
        {last !== undefined ? <Circle cx={x(values.length - 1)} cy={y(last)} r={DOT} fill={c.chart1} stroke={c.surface} strokeWidth={border.sticker} /> : null}
      </Svg>
    </View>
  );
}
