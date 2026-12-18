/**
 * The only module that queries `astro:content`. Keep it thin: the logic lives
 * in `posts.ts`, which is unit tested.
 */
import { type CollectionEntry, getCollection } from "astro:content";
import { isPublished, sortByDateDesc } from "./posts.ts";

export type Post = CollectionEntry<"blog">;

/** Posts newest first. Drafts are included in `astro dev` so they can be previewed. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection("blog", (post) => import.meta.env.DEV || isPublished(post));
  return sortByDateDesc(posts);
}
