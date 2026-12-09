import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, fontProviders } from "astro/config";
import { site } from "./src/data/site.ts";

export default defineConfig({
  site: site.url,
  // GitHub Pages serves every page as `<path>/index.html` and redirects `/path` to
  // `/path/`. Requiring the slash keeps dev, canonical URLs and links consistent.
  trailingSlash: "always",
  // Whitespace follows Astro's default JSX rules, which is also what Biome's
  // formatter assumes for Astro markup. Don't set `compressHTML: true`: the
  // formatter would then add visible spaces inside links when it rewraps them.
  redirects: {
    // The résumé lived at /portfolio/ before; keep old links working.
    "/portfolio": "/cv/",
  },
  integrations: [
    sitemap({
      // /og/ only exists to be captured into og.png by scripts/render-assets.ts.
      filter: (page) => new URL(page).pathname !== "/og/",
      customPages: [new URL(site.assets.cv, site.url).href],
    }),
  ],
  // Downloaded at build time and self-hosted: no requests to Google from the
  // browser, and the generated PDF looks the same on any machine.
  fonts: [
    {
      provider: fontProviders.google(),
      name: "Inter Tight",
      cssVariable: "--font-inter-tight",
      weights: ["400 700"],
      // Italic is only downloaded by pages that use it (emphasis in posts).
      styles: ["normal", "italic"],
      subsets: ["latin"],
      fallbacks: ["ui-sans-serif", "system-ui", "sans-serif"],
    },
  ],
  markdown: {
    shikiConfig: {
      themes: { light: "github-light", dark: "github-dark" },
      // Emits `light-dark()` colors, which follow the page's `color-scheme`.
      defaultColor: "light-dark()",
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
