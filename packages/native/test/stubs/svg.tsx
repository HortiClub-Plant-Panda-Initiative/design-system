// react-native-svg ships native source that vitest cannot read. In tests every shape becomes the plain SVG element
// with the same name, so the geometry, colours and accessibility props the components set can still be checked.
import { createElement, forwardRef, type ReactNode } from "react";

type Props = Record<string, unknown> & { children?: ReactNode };

const shape = (tag: string) =>
  forwardRef<SVGElement, Props>(function Shape({ children, ...props }, ref) {
    const { onLayout: _onLayout, ...rest } = props;
    return createElement(tag, { ...rest, ref }, children as ReactNode);
  });

export const Svg = shape("svg");
export const Circle = shape("circle");
export const ClipPath = shape("clipPath");
export const Defs = shape("defs");
export const Ellipse = shape("ellipse");
export const G = shape("g");
export const Line = shape("line");
export const LinearGradient = shape("linearGradient");
export const Mask = shape("mask");
export const Path = shape("path");
export const Pattern = shape("pattern");
export const Polygon = shape("polygon");
export const Polyline = shape("polyline");
export const RadialGradient = shape("radialGradient");
export const Rect = shape("rect");
export const Stop = shape("stop");
export const Symbol = shape("symbol");
export const Text = shape("text");
export const TSpan = shape("tspan");
export const Use = shape("use");

export function SvgXml({ xml, width, height, ...rest }: { xml: string; width?: number; height?: number } & Props) {
  return createElement("div", { "data-svgxml": "", style: { width, height }, ...rest, dangerouslySetInnerHTML: { __html: xml } });
}

export default Svg;
