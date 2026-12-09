# atorrescogollo.github.io

Source of [atorrescogollo.github.io](https://atorrescogollo.github.io): the personal site of
Álvaro Torres Cogollo. It has a landing page, an online CV (also published as
[`/cv.pdf`](https://atorrescogollo.github.io/cv.pdf)), and a small blog with an RSS feed.

It is a static site built with [Astro](https://astro.build), TypeScript and
[Tailwind CSS](https://tailwindcss.com), deployed to GitHub Pages from `main`.

## Editing content

| What                                   | Where                    |
| -------------------------------------- | ------------------------ |
| CV: experience, skills, projects, etc. | `src/data/resume.ts`     |
| Site name, URL, description            | `src/data/site.ts`       |
| Blog posts                             | `src/content/blog/*.md`  |
| Colors and typography                  | `src/styles/global.css`  |

The CV is typed data, not Markdown. The landing page, the CV page, the PDF, the JSON-LD and the
social preview image all read from it, so they can't disagree. In bullet points and project
descriptions, `**text**` is emphasized. Years of experience are computed at build time.

A post is a Markdown file whose name becomes its URL (`my-post.md` → `/blog/my-post/`):

```md
---
title: "Post title"
description: "One or two sentences, used in listings, RSS and search results."
pubDate: 2026-01-31
updatedDate: 2026-02-14 # optional
tags: ["Kubernetes", "Terraform"] # optional
draft: true # optional: visible in `npm run dev` only
---
```

The frontmatter is validated when building (`src/content.config.ts`). The "Writing" section and
navigation only appear once at least one post is published.

## Commands

Requires the Node.js version in `.node-version`, and Chrome, Chromium, Brave or Edge installed
(see [Generated assets](#generated-assets)).

| Command              | What it does                                                    |
| -------------------- | --------------------------------------------------------------- |
| `npm run dev`        | Development server at http://localhost:4321, drafts included    |
| `npm run build`      | Production build into `dist/`, including `cv.pdf` and `og.png`  |
| `npm run preview`    | Serves `dist/`                                                  |
| `npm run format`     | Formats and fixes lint issues (Biome), sorts Tailwind classes   |
| `npm run lint`       | Fails on any formatting or lint issue                           |
| `npm run check`      | Type-checks `.astro` and `.ts` files, tests and scripts included |
| `npm test`           | Unit tests (`src/**/*.test.ts`)                                 |
| `npm run test:build` | Tests the contents of `dist/` (run after `build`)               |
| `npm run verify`     | All of the above, in the same order as CI                       |

## How it is organized

```
src/
  data/         Typed content: site.ts, resume.ts (+ a test of its invariants)
  lib/          Pure functions (dates, text, posts, SEO), each with unit tests.
                content.ts is the only module that reads Astro collections.
  components/   Small Astro components; cv/ and blog/ hold page-specific ones
  layouts/      Document (<html>, <head>) and Page (header, main, footer)
  pages/        Routes: /, /cv/, /blog/, tags, RSS, 404, favicon and the OG card
  icons/        SVG icons imported as components, plus the logo
  styles/       global.css: Tailwind, the design tokens and print styles
scripts/        render-assets.ts: renders cv.pdf and og.png after the build
tests/          build-output.test.ts: checks the built site
```

Logic lives in `src/lib` as plain TypeScript, so it is tested with Node's built-in test runner
and no test framework. Components only lay out data.

Colors are semantic tokens (`canvas`, `surface`, `line`, `ink`, `muted`, `accent`) defined with
CSS `light-dark()`. Dark mode follows the operating system with no `dark:` variants, and Tailwind's
default palette is disabled so only these tokens can be used. Every text color meets WCAG AA
contrast in both schemes.

## Generated assets

`npm run build` runs `astro build` and then `scripts/render-assets.ts`, which serves `dist/`,
opens it in a locally installed Chromium-based browser and:

- prints `/cv/` to `dist/cv.pdf` (A4, print styles from `global.css`, tagged and with an outline);
- screenshots `/og/` to `dist/og.png` (1200×630 social preview), then deletes `/og/`.

The browser is found automatically on Linux and macOS. Set `CHROME_PATH` to use another one. The
PDF is therefore always the same content as the CV page.

## Tests

- **Unit tests** cover the logic in `src/lib` and the invariants of the real CV data: valid and
  ordered periods, at most one ongoing job, balanced `**` markers, https links.
- **Build output tests** check every built page has a language, title, description, one `h1`, a
  canonical URL (or `noindex`) and valid JSON-LD. They also check that every internal link and
  anchor resolves, the sitemap lists exactly the indexable pages, the RSS feed is valid, the PDF
  has at most two pages and the preview image is 1200×630. These are what make it safe to
  merge dependency updates without opening the site.
- **Type checking** runs `astro check` with Astro's `strictest` preset.

## Dependencies

Every dependency has a reason to exist. `dependencies` are what `npm run build` needs;
`devDependencies` only verify the code. Versions are pinned exactly (`.npmrc`) and updated by
Renovate.

| Package                   | Why                                                                     |
| ------------------------- | ----------------------------------------------------------------------- |
| `astro`                   | The site generator. Also covers Markdown, syntax highlighting (Shiki), self-hosted fonts and SVG imports, so none of those need a package |
| `@astrojs/sitemap`        | Generates the sitemap referenced by `robots.txt`                        |
| `@astrojs/rss`            | Generates the RSS feed for the blog                                     |
| `tailwindcss`             | Styling                                                                 |
| `@tailwindcss/vite`       | Tailwind 4's integration with Vite, which Astro builds on               |
| `@tailwindcss/typography` | Typography for Markdown posts (`prose`)                                 |
| `playwright-core`         | Drives the installed browser to render `cv.pdf` and `og.png`. It doesn't download browsers and has no dependencies |
| `typescript`              | Required by `@astrojs/check`                                            |
| `@astrojs/check`          | Type-checks `.astro` files, which `tsc` cannot read                     |
| `@biomejs/biome`          | Formatter and linter for TS, Astro, CSS and JSON, with Tailwind class sorting. One binary instead of ESLint + Prettier and their plugins |
| `@types/node`             | Types for `node:test`, `node:fs`, etc. in tests and scripts             |

`overrides` in `package.json` lifts `@tailwindcss/typography`'s exact pin of
`postcss-selector-parser@6.0.10` (advisory GHSA-rj75-hqrm-r3gf) to a compatible 6.1 release.
Remove it once a typography release drops that pin.

Deliberately not used: a test framework (Node's `node:test` runs `.ts` files directly), an icon
library (a few SVG files), a date library (`Intl`), a font package (Astro's Fonts API), a class
name helper (Astro's `class:list`), or a CMS/Markdown file for the CV (typed data).

## CI, deployment and updates

`.github/workflows/ci.yml` runs `lint`, `check`, `test`, `build` and `test:build` on every pull
request and push. On `main` it then deploys `dist/` to GitHub Pages. Actions are pinned to commit
SHAs.

[Renovate](https://docs.renovatebot.com) (`.github/renovate.json5`) opens update PRs weekly, waits
3 days after each release, groups packages that are released together (Astro, Tailwind, Node.js,
GitHub Actions), and merges minor, patch and lock-file updates by itself once CI passes. Major
updates wait for review. TypeScript is held below 7 until `@astrojs/check` supports it.
