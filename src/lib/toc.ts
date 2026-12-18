import { slugify } from "./text.ts";

/** An entry of a page's "On this page" list. */
export interface TocItem {
  readonly id: string;
  readonly text: string;
  /** 2 for a section (`h2`), 3 for a subsection (`h3`). */
  readonly depth: 2 | 3;
}

/** Heading as returned by Astro's `render()` for Markdown. */
export interface MarkdownHeading {
  readonly depth: number;
  readonly slug: string;
  readonly text: string;
}

/**
 * Entry for a heading whose id comes from `slugify(text)`, which is how
 * `Section` and `JobEntry` set their ids.
 */
export function tocItem(text: string, depth: 2 | 3 = 2): TocItem {
  return { id: slugify(text), text, depth };
}

/** The `h2` and `h3` headings of a Markdown document, in order. */
export function tocFromHeadings(headings: readonly MarkdownHeading[]): TocItem[] {
  return headings.flatMap(({ depth, slug, text }) =>
    depth === 2 || depth === 3 ? [{ id: slug, text, depth }] : [],
  );
}
