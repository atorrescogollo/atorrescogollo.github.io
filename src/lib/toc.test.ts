import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { tocFromHeadings, tocItem } from "./toc.ts";

describe("tocItem", () => {
  it("derives the id the way Section does", () => {
    assert.deepEqual(tocItem("Open source"), { id: "open-source", text: "Open source", depth: 2 });
    assert.deepEqual(tocItem("Telefónica", 3), { id: "telefonica", text: "Telefónica", depth: 3 });
  });
});

describe("tocFromHeadings", () => {
  it("keeps h2 and h3 headings in order and drops the rest", () => {
    const toc = tocFromHeadings([
      { depth: 1, slug: "title", text: "Title" },
      { depth: 2, slug: "why", text: "Why" },
      { depth: 3, slug: "cost", text: "Cost" },
      { depth: 4, slug: "detail", text: "Detail" },
      { depth: 2, slug: "how", text: "How" },
    ]);
    assert.deepEqual(
      toc.map(({ id, depth }) => `${depth}:${id}`),
      ["2:why", "3:cost", "2:how"],
    );
  });
});
