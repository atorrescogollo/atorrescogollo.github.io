/**
 * Post-build step (`npm run build` runs it after `astro build`). Renders files
 * that are derived from the site itself, so they can never drift from it:
 *
 *   /cv/ → dist/cv.pdf   the résumé, printed with the page's `print:` styles
 *   /og/ → dist/og.png   the social preview image; /og/ is then deleted
 *
 * It drives an installed Chrome-based browser (GitHub's runners ship Chrome),
 * so no browser download is needed. Set CHROME_PATH to pick a specific binary.
 */
import { existsSync } from "node:fs";
import { rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { preview } from "astro";
import { chromium, type Page } from "playwright-core";
import { site } from "../src/data/site.ts";

const root = new URL("../", import.meta.url);
const dist = new URL("dist/", root);

const BROWSERS = [
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
];

function findBrowser(): string {
  const path = process.env.CHROME_PATH || BROWSERS.find((candidate) => existsSync(candidate));
  if (!path) {
    throw new Error(
      `No Chrome-based browser found. Install one or set CHROME_PATH. Looked in:\n  ${BROWSERS.join("\n  ")}`,
    );
  }
  return path;
}

async function open(page: Page, url: string): Promise<void> {
  const response = await page.goto(url, { waitUntil: "networkidle" });
  if (!response?.ok()) {
    throw new Error(`GET ${url} returned ${response?.status() ?? "no response"}`);
  }
  await page.evaluate(() => document.fonts.ready);
}

const server = await preview({ root: fileURLToPath(root), logLevel: "warn" });
const browser = await chromium.launch({ executablePath: findBrowser() });

try {
  const origin = `http://localhost:${server.port}`;
  const page = await browser.newPage({ colorScheme: "light" });

  await open(page, `${origin}/cv/`);
  await page.pdf({
    path: fileURLToPath(new URL(site.assets.cv.slice(1), dist)),
    preferCSSPageSize: true,
    tagged: true,
    outline: true,
  });

  const { path, width, height } = site.assets.ogImage;
  await page.setViewportSize({ width, height });
  await open(page, `${origin}/og/`);
  await page.screenshot({ path: fileURLToPath(new URL(path.slice(1), dist)) });
} finally {
  await browser.close();
  await server.stop();
}

await rm(new URL("og/", dist), { recursive: true });
console.log(`Rendered dist${site.assets.cv} and dist${site.assets.ogImage.path}`);
