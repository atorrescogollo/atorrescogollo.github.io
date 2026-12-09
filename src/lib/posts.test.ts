import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  collectTags,
  groupByYear,
  isPublished,
  type PostLike,
  readingMinutes,
  sortByDateDesc,
} from "./posts.ts";

function post(id: string, pubDate: string, tags: string[] = [], draft = false): PostLike {
  return { id, data: { title: id, pubDate: new Date(pubDate), draft, tags } };
}

const ids = (posts: readonly PostLike[]) => posts.map((p) => p.id);

describe("isPublished", () => {
  it("excludes drafts", () => {
    assert.equal(isPublished(post("a", "2024-01-01")), true);
    assert.equal(isPublished(post("b", "2024-01-01", [], true)), false);
  });
});

describe("sortByDateDesc", () => {
  it("puts the newest post first without mutating the input", () => {
    const input = [post("old", "2023-05-01"), post("new", "2025-02-01"), post("mid", "2024-01-01")];
    assert.deepEqual(ids(sortByDateDesc(input)), ["new", "mid", "old"]);
    assert.deepEqual(ids(input), ["old", "new", "mid"]);
  });

  it("orders posts from the same day by id for stable builds", () => {
    const input = [post("b", "2024-01-01"), post("a", "2024-01-01")];
    assert.deepEqual(ids(sortByDateDesc(input)), ["a", "b"]);
  });
});

describe("groupByYear", () => {
  it("groups by UTC year, newest first", () => {
    const groups = groupByYear([
      post("a", "2024-03-01"),
      post("b", "2025-01-01T00:30:00Z"),
      post("c", "2024-12-31T23:30:00Z"),
    ]);
    assert.deepEqual(
      groups.map((g) => [g.year, ids(g.posts)]),
      [
        [2025, ["b"]],
        [2024, ["c", "a"]],
      ],
    );
  });

  it("returns no groups for no posts", () => {
    assert.deepEqual(groupByYear([]), []);
  });
});

describe("collectTags", () => {
  it("counts tags and sorts by usage, then name", () => {
    const tags = collectTags([
      post("1", "2024-01-01", ["Terraform", "AWS"]),
      post("2", "2024-02-01", ["AWS", "Kubernetes"]),
      post("3", "2024-03-01", ["AWS"]),
    ]);
    assert.deepEqual(tags, [
      { name: "AWS", slug: "aws", count: 3 },
      { name: "Kubernetes", slug: "kubernetes", count: 1 },
      { name: "Terraform", slug: "terraform", count: 1 },
    ]);
  });

  it("counts a tag repeated within one post once", () => {
    assert.deepEqual(collectTags([post("1", "2024-01-01", ["Go", "Go"])]), [
      { name: "Go", slug: "go", count: 1 },
    ]);
  });

  it("rejects different spellings that share a URL", () => {
    assert.throws(
      () => collectTags([post("1", "2024-01-01", ["DevOps"]), post("2", "2024-01-02", ["devops"])]),
      /"DevOps" and "devops" would share \/blog\/tags\/devops\//,
    );
  });

  it("rejects tags without URL-safe characters", () => {
    assert.throws(() => collectTags([post("1", "2024-01-01", ["!!"])]), /no URL-safe characters/);
  });
});

describe("readingMinutes", () => {
  it("rounds to whole minutes with a one-minute minimum", () => {
    assert.equal(readingMinutes(""), 1);
    assert.equal(readingMinutes("word ".repeat(220)), 1);
    assert.equal(readingMinutes("word ".repeat(1100)), 5);
  });

  it("counts words across any whitespace", () => {
    assert.equal(readingMinutes("a\nb\tc  d", 2), 2);
  });
});
