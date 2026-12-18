import Download from "./download.svg";
import FileText from "./file-text.svg";
import Github from "./github.svg";
import House from "./house.svg";
import Linkedin from "./linkedin.svg";
import List from "./list.svg";
import Mail from "./mail.svg";
import MapPin from "./map-pin.svg";
import Phone from "./phone.svg";
import Rss from "./rss.svg";

/**
 * Icons from Lucide (ISC license), drawn with `currentColor`. Add one by
 * dropping its SVG here and registering it below.
 */
export const icons = {
  download: Download,
  "file-text": FileText,
  github: Github,
  house: House,
  linkedin: Linkedin,
  list: List,
  mail: Mail,
  "map-pin": MapPin,
  phone: Phone,
  rss: Rss,
} as const;

export type IconName = keyof typeof icons;
