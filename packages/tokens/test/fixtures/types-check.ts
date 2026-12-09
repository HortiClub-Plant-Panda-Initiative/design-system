import { tokens, colors, text, space, shadow, themes, motion } from "../../dist/native.js";
import { formatPrice, currencyCode } from "../../dist/format.js";

const bg: string = colors.light.bg;
const dark: string = colors.dark.surface2;
const size: number = text.h1.fontSize;
const face: string = text.display.fontFamily;
const gap: number = space["2.5"];
const offset: number = shadow.dark.sticker.shadowOffset.width;
const spring: readonly [number, number, number, number] = motion.ease.spring;
const t: string = themes.light.colors.onAction;
const price: string = formatPrice(1200);
const code: "PKR" = currencyCode;
const all = tokens.theme.default;

// @ts-expect-error a role that does not exist
colors.light.notARole;
// @ts-expect-error a text style that does not exist
text.huge;
// @ts-expect-error spacing off the scale
space["7"];
// @ts-expect-error price needs a number
formatPrice("1200");

export { bg, dark, size, face, gap, offset, spring, t, price, code, all };
