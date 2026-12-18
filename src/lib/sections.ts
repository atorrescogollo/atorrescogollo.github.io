/**
 * The site has two separate sections, each with its own sidebar: "about"
 * (overview and CV) and "blog" (posts, tags and search).
 */
export type SiteSection = "about" | "blog";

export function sectionOf(pathname: string): SiteSection {
  return pathname.startsWith("/blog/") ? "blog" : "about";
}
