import ArrowLeft from "./arrow-left.svg";
import ArrowRight from "./arrow-right.svg";
import Download from "./download.svg";
import GitHub from "./github.svg";
import LinkedIn from "./linkedin.svg";
import Mail from "./mail.svg";
import MapPin from "./map-pin.svg";
import Phone from "./phone.svg";
import Rss from "./rss.svg";

/**
 * Stroke icons from Lucide (ISC license); brand marks from Simple Icons (CC0).
 * Add an icon by dropping its SVG here and registering it below.
 */
export const icons = {
  "arrow-left": ArrowLeft,
  "arrow-right": ArrowRight,
  download: Download,
  github: GitHub,
  linkedin: LinkedIn,
  mail: Mail,
  "map-pin": MapPin,
  phone: Phone,
  rss: Rss,
} as const;

export type IconName = keyof typeof icons;
