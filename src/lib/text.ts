export interface TextSegment {
  readonly text: string;
  readonly strong: boolean;
}

/**
 * Splits text on `**` markers into plain and strong segments, so templates can
 * render emphasis without `set:html`. Unbalanced markers throw, which fails the
 * build instead of shipping a stray `**`.
 */
export function parseEmphasis(input: string): TextSegment[] {
  const parts = input.split("**");
  if (parts.length % 2 === 0) {
    throw new Error(`Unbalanced "**" in: ${input}`);
  }
  return parts
    .map((text, index) => ({ text, strong: index % 2 === 1 }))
    .filter((segment) => segment.text !== "");
}

/** `"https://www.linkedin.com/in/someone/"` → `"linkedin.com/in/someone"` */
export function displayUrl(url: string): string {
  const { host, pathname } = new URL(url);
  return `${host.replace(/^www\./, "")}${pathname.replace(/\/+$/, "")}`;
}

/** `"+34 649 534 655"` → `"tel:+34649534655"` */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

/** Lowercase, with accents dropped: `"Telefónica"` → `"telefonica"`. */
export function fold(text: string): string {
  // NFKD splits "ó" into "o" + a combining accent, which is then removed.
  return text
    .normalize("NFKD")
    .replace(/\p{Mark}/gu, "")
    .toLowerCase();
}

/** `"Infrastructure as Code"` → `"infrastructure-as-code"`; accents are dropped. */
export function slugify(text: string): string {
  return fold(text)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
