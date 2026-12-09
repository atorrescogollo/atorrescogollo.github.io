import ArrowDown from "./arrow-down.svg";
import ArrowLeft from "./arrow-left.svg";
import ArrowRight from "./arrow-right.svg";

/**
 * Arrows from Lucide (ISC license), with square caps to match the type.
 * Add an icon by dropping its SVG here and registering it below.
 */
export const icons = {
  "arrow-down": ArrowDown,
  "arrow-left": ArrowLeft,
  "arrow-right": ArrowRight,
} as const;

export type IconName = keyof typeof icons;
