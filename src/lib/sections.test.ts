import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { sectionOf } from "./sections.ts";

describe("sectionOf", () => {
  it("puts the blog index, posts and tag pages in the blog section", () => {
    for (const path of ["/blog/", "/blog/some-post/", "/blog/tags/devops/"]) {
      assert.equal(sectionOf(path), "blog", path);
    }
  });

  it("puts everything else in the about section", () => {
    for (const path of ["/", "/cv/", "/404.html", "/blogroll/"]) {
      assert.equal(sectionOf(path), "about", path);
    }
  });
});
