import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { site } from "../data/site.ts";
import { getPosts } from "../lib/content.ts";
import { isPublished } from "../lib/posts.ts";

export const GET: APIRoute = async () => {
  // Never publish drafts, even when `astro dev` includes them.
  const posts = (await getPosts()).filter(isPublished);

  return rss({
    title: `${site.blog.title} · ${site.name}`,
    description: site.blog.description,
    site: site.url,
    trailingSlash: true,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: `/blog/${post.id}/`,
      categories: [...post.data.tags],
    })),
    customData: `<language>${site.locale}</language>`,
  });
};
