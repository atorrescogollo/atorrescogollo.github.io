import { slugify } from "./text.ts";

/**
 * Blog logic, independent of `astro:content` so it can be unit tested.
 * `PostLike` is the subset of a blog `CollectionEntry` these helpers need.
 */
export interface PostLike {
  readonly id: string;
  readonly body?: string | undefined;
  readonly data: {
    readonly title: string;
    readonly pubDate: Date;
    readonly draft: boolean;
    readonly tags: readonly string[];
  };
}

export interface TagSummary {
  readonly name: string;
  readonly slug: string;
  readonly count: number;
}

export interface YearGroup<T> {
  readonly year: number;
  readonly posts: readonly T[];
}

export function isPublished(post: PostLike): boolean {
  return !post.data.draft;
}

/** Newest first; ties broken by id so the order is stable across builds. */
export function sortByDateDesc<T extends PostLike>(posts: readonly T[]): T[] {
  return [...posts].sort(
    (a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime() || a.id.localeCompare(b.id),
  );
}

/** Groups posts by UTC publication year, newest year and post first. */
export function groupByYear<T extends PostLike>(posts: readonly T[]): YearGroup<T>[] {
  const groups = new Map<number, T[]>();
  for (const post of sortByDateDesc(posts)) {
    const year = post.data.pubDate.getUTCFullYear();
    const group = groups.get(year);
    if (group) group.push(post);
    else groups.set(year, [post]);
  }
  return [...groups].map(([year, grouped]) => ({ year, posts: grouped }));
}

/**
 * Every tag with its post count, most used first. Throws when two spellings
 * map to the same URL (e.g. "DevOps" and "devops"), so tags stay consistent.
 */
export function collectTags(posts: readonly PostLike[]): TagSummary[] {
  const bySlug = new Map<string, TagSummary>();
  for (const post of posts) {
    for (const name of new Set(post.data.tags)) {
      const slug = slugify(name);
      if (slug === "") {
        throw new Error(`Tag "${name}" in post "${post.id}" has no URL-safe characters`);
      }
      const existing = bySlug.get(slug);
      if (existing && existing.name !== name) {
        throw new Error(
          `Tags "${existing.name}" and "${name}" would share /blog/tags/${slug}/; use one spelling`,
        );
      }
      bySlug.set(slug, { name, slug, count: (existing?.count ?? 0) + 1 });
    }
  }
  return [...bySlug.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/** Estimated reading time in whole minutes (at least one). */
export function readingMinutes(body: string, wordsPerMinute = 220): number {
  const words = body.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / wordsPerMinute));
}
