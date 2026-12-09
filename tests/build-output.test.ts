/**
 * Checks the production build in dist/ (run `npm run build` first). These are
 * the guarantees that make unattended dependency updates safe: every page has
 * its metadata, every internal link resolves, the sitemap matches the pages,
 * and the generated PDF and preview image exist and look right.
 */
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { site } from "../src/data/site.ts";

const DIST = new URL("../dist/", import.meta.url);
if (!existsSync(DIST)) {
  throw new Error("dist/ not found: run `npm run build` first");
}

const readText = (file: string) => readFileSync(new URL(file, DIST), "utf8");
const readBytes = (file: string) => readFileSync(new URL(file, DIST));

interface Page {
  /** File inside dist/, e.g. `cv/index.html`. */
  readonly file: string;
  /** URL path it is served at, e.g. `/cv/`. */
  readonly path: string;
  readonly html: string;
}

const pages: Page[] = readdirSync(DIST, { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith(".html") && !file.startsWith("google"))
  .map((file) => ({
    file,
    path: `/${file.replace(/(^|\/)index\.html$/, "$1")}`,
    html: readText(file),
  }));

const isRedirect = (page: Page) => page.html.includes('http-equiv="refresh"');
const isNoindex = (page: Page) => page.html.includes('<meta name="robots" content="noindex">');
const contentPages = pages.filter((page) => !isRedirect(page));
const indexablePages = contentPages.filter((page) => !isNoindex(page));

/** Values of every `attribute="…"` in the HTML (Astro always emits double quotes). */
function attributeValues(html: string, attribute: string): string[] {
  return [...html.matchAll(new RegExp(`\\s${attribute}="([^"]*)"`, "g"))].map((m) => m[1] ?? "");
}

function metaContent(html: string, key: string): string | undefined {
  return new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)"`).exec(html)?.[1];
}

/** Whether a root-relative URL is served by a file in dist/. */
function resolves(url: string): boolean {
  const path = decodeURIComponent(url.replace(/[?#].*$/, "")).slice(1);
  const file = path === "" || path.endsWith("/") ? `${path}index.html` : path;
  return existsSync(new URL(file, DIST));
}

describe("pages", () => {
  it("include the expected routes", () => {
    const paths = pages.map((page) => page.path);
    for (const path of ["/", "/cv/", "/blog/", "/404.html", "/portfolio/"]) {
      assert.ok(paths.includes(path), `missing ${path}`);
    }
  });

  for (const page of contentPages) {
    describe(page.path, () => {
      it("declares language, title and description", () => {
        assert.match(page.html, /^<!DOCTYPE html><html lang="en">/i);
        assert.match(page.html, /<title>[^<]+<\/title>/);
        assert.ok(metaContent(page.html, "description"), "missing meta description");
      });

      it("has exactly one h1", () => {
        assert.equal(page.html.match(/<h1[\s>]/g)?.length, 1);
      });

      it("is canonical or explicitly noindex", () => {
        if (isNoindex(page)) return;
        assert.ok(
          page.html.includes(`<link rel="canonical" href="${site.url}${page.path}">`),
          "canonical URL must match the served path",
        );
      });

      it("has social preview metadata pointing at the generated image", () => {
        assert.equal(metaContent(page.html, "og:image"), `${site.url}${site.assets.ogImage.path}`);
        assert.ok(metaContent(page.html, "og:title"));
      });

      it("has valid JSON-LD", () => {
        const scripts = page.html.matchAll(
          /<script type="application\/ld\+json">(.*?)<\/script>/gs,
        );
        for (const [, json] of scripts) {
          const data: unknown = JSON.parse(json ?? "");
          assert.equal((data as { "@context"?: unknown })["@context"], "https://schema.org");
        }
      });
    });
  }
});

describe("links", () => {
  it("resolve every internal link and asset to a file in dist/", () => {
    const broken = pages.flatMap((page) =>
      [...attributeValues(page.html, "href"), ...attributeValues(page.html, "src")]
        .filter((url) => url.startsWith("/") && !url.startsWith("//"))
        .filter((url) => !resolves(url))
        .map((url) => `${page.path} → ${url}`),
    );
    assert.deepEqual(broken, []);
  });

  it("resolve every in-page anchor to an element id", () => {
    const broken = pages.flatMap((page) => {
      const ids = new Set(attributeValues(page.html, "id"));
      return attributeValues(page.html, "href")
        .filter((href) => href.startsWith("#") && !ids.has(href.slice(1)))
        .map((href) => `${page.path} → ${href}`);
    });
    assert.deepEqual(broken, []);
  });

  it("use the trailing-slash form for pages", () => {
    const unslashed = pages.flatMap((page) =>
      attributeValues(page.html, "href")
        .filter((href) => /^\/[^#?]*[^/]$/.test(href) && !/\.\w+$/.test(href))
        .map((href) => `${page.path} → ${href}`),
    );
    assert.deepEqual(unslashed, []);
  });

  it("never point at a local server", () => {
    for (const page of pages) assert.doesNotMatch(page.html, /localhost|127\.0\.0\.1/, page.path);
  });
});

describe("search engines", () => {
  it("advertise the sitemap in robots.txt", () => {
    assert.match(
      readText("robots.txt"),
      new RegExp(`^Sitemap: ${site.url}/sitemap-index.xml$`, "m"),
    );
  });

  it("list exactly the indexable pages and the PDF in the sitemap", () => {
    assert.match(readText("sitemap-index.xml"), /<loc>[^<]+\/sitemap-0\.xml<\/loc>/);
    const listed = [...readText("sitemap-0.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    const expected = [
      ...indexablePages.map((page) => `${site.url}${page.path}`),
      `${site.url}${site.assets.cv}`,
    ];
    assert.deepEqual(listed.sort(), expected.sort());
  });

  it("keep the Search Console verification file", () => {
    assert.ok(existsSync(new URL("google257544615f098125.html", DIST)));
  });

  it("redirect the old /portfolio/ URL to /cv/", () => {
    const html = readText("portfolio/index.html");
    assert.match(html, /<meta http-equiv="refresh" content="0;url=\/cv\/">/);
  });
});

describe("feeds and generated assets", () => {
  it("publish an RSS 2.0 feed whose items link to built posts", () => {
    const rss = readText("rss.xml");
    assert.match(rss, /^<\?xml[^>]*\?><rss version="2\.0"/);
    assert.match(rss, /<channel><title>[^<]+<\/title>/);
    for (const [, link = ""] of rss.matchAll(/<item>.*?<link>([^<]+)<\/link>/gs)) {
      assert.ok(link.startsWith(`${site.url}/blog/`), `unexpected item link ${link}`);
      assert.ok(resolves(new URL(link).pathname), `feed links to a missing page: ${link}`);
    }
  });

  it("serve the logo as an SVG favicon", () => {
    assert.match(readText("favicon.svg"), /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  });

  it("render the CV as a PDF of at most two pages", () => {
    const pdf = readBytes(site.assets.cv.slice(1)).toString("latin1");
    assert.ok(pdf.startsWith("%PDF-"), "not a PDF");
    const pageCount = pdf.match(/\/Type\s*\/Page(?!s)/g)?.length ?? 0;
    assert.ok(pageCount >= 1 && pageCount <= 2, `expected 1–2 pages, got ${pageCount}`);
    assert.doesNotMatch(pdf, /localhost|127\.0\.0\.1/, "the PDF links to the local preview server");
  });

  it("render the social preview as a PNG of the declared size", () => {
    const { path, width, height } = site.assets.ogImage;
    const png = readBytes(path.slice(1));
    assert.ok(
      png.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
      "not a PNG",
    );
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [width, height]);
  });

  it("remove the page the preview image is rendered from", () => {
    assert.equal(existsSync(new URL("og/", DIST)), false);
  });
});
