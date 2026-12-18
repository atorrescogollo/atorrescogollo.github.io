/**
 * Site-wide settings. Plain TypeScript (no `astro:*` imports) so that
 * `astro.config.ts`, pages, unit tests and build-output tests can all share it.
 */
export const site = {
  url: "https://atorrescogollo.github.io",
  name: "Álvaro Torres Cogollo",
  description:
    "Álvaro Torres Cogollo — Senior DevOps Engineer specializing in Infrastructure as Code, cloud infrastructure, and automation.",
  locale: "en",
  repository: "https://github.com/atorrescogollo/atorrescogollo.github.io",
  blog: {
    title: "Blog",
    description:
      "Technical blog posts about DevOps, Infrastructure as Code, and cloud engineering.",
  },
  assets: {
    /** Maintained by hand in `public/`; not generated from the CV data. */
    cv: "/cv.pdf",
    /** Rendered at build time by `scripts/render-assets.ts`. */
    ogImage: { path: "/og.png", width: 1200, height: 630 },
  },
} as const;
