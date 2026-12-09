import type { Resume } from "../data/resume.ts";
import { currentJob } from "./resume.ts";

/** A schema.org JSON-LD object. */
export type JsonLd = Readonly<Record<string, unknown>>;

/** `"CV"` → `"CV · Site Name"`; no title → just the site name. */
export function pageTitle(title: string | undefined, siteName: string): string {
  return title ? `${title} · ${siteName}` : siteName;
}

export function absoluteUrl(path: string, base: string): string {
  return new URL(path, base).href;
}

/**
 * Serializes JSON-LD for an inline `<script>`. `<` is escaped so that content
 * such as `</script>` inside a string cannot terminate the script element.
 */
export function serializeJsonLd(data: JsonLd): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function personSchema(resume: Resume, url: string): JsonLd {
  const job = currentJob(resume.experience);
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: resume.name,
    jobTitle: resume.role,
    description: resume.headline,
    url,
    email: `mailto:${resume.contact.email}`,
    sameAs: [resume.contact.github, resume.contact.linkedin],
    ...(job && { worksFor: { "@type": "Organization", name: job.company } }),
  };
}

export interface BlogPostingInput {
  readonly title: string;
  readonly description: string;
  readonly url: string;
  readonly published: Date;
  readonly modified?: Date | undefined;
  readonly tags: readonly string[];
  readonly author: { readonly name: string; readonly url: string };
}

export function blogPostingSchema(post: BlogPostingInput): JsonLd {
  const author = { "@type": "Person", name: post.author.name, url: post.author.url };
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    url: post.url,
    mainEntityOfPage: { "@type": "WebPage", "@id": post.url },
    datePublished: post.published.toISOString(),
    dateModified: (post.modified ?? post.published).toISOString(),
    author,
    publisher: author,
    ...(post.tags.length > 0 && { keywords: post.tags.join(", ") }),
  };
}
