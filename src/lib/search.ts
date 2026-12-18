/**
 * Post search used by the filter on /blog/. Matching ignores case and accents,
 * and every word of the query must appear somewhere in the text, in any order:
 * "terraform iac" matches a post about "IaC with Terraform".
 */
import { fold } from "./text.ts";

/** The text a post is searched by: its fields joined and folded. */
export function searchText(fields: readonly string[]): string {
  return fold(fields.join(" "));
}

/** Whether every word in `query` occurs in `text` (from `searchText`). A blank query matches. */
export function matchesQuery(query: string, text: string): boolean {
  return fold(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => text.includes(word));
}

/** Status line under the search box, e.g. "3 posts" or "1 of 3 posts". */
export function describeResults(shown: number, total: number, query: string): string {
  const posts = (count: number) => `${count} ${count === 1 ? "post" : "posts"}`;
  if (query.trim() === "") return posts(total);
  if (shown === 0) return `No posts match “${query.trim()}”.`;
  return `${shown} of ${posts(total)}`;
}
