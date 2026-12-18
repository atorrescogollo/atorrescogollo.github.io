import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const blog = defineCollection({
  loader: glob({ base: "./src/content/blog", pattern: "**/*.md" }),
  schema: z
    .object({
      title: z.string().min(1),
      /** Used in post lists, meta descriptions and the RSS feed. */
      description: z.string().min(1),
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      tags: z.array(z.string().min(1)).default([]),
      /** Drafts are visible in `astro dev` only. */
      draft: z.boolean().default(false),
    })
    .refine((post) => !post.updatedDate || post.updatedDate >= post.pubDate, {
      error: "updatedDate cannot be earlier than pubDate",
      path: ["updatedDate"],
    }),
});

export const collections = { blog };
