import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { describeResults, matchesQuery, searchText } from "./search.ts";

describe("matchesQuery", () => {
  const text = searchText(["Getting Started with IaC", "Terraform basics", "DevOps"]);

  it("matches an empty or blank query", () => {
    assert.ok(matchesQuery("", text));
    assert.ok(matchesQuery("   ", text));
  });

  it("requires every word, in any order", () => {
    assert.ok(matchesQuery("terraform iac", text));
    assert.ok(!matchesQuery("terraform kubernetes", text));
  });

  it("ignores case and accents in the query", () => {
    assert.ok(matchesQuery("DEVÓPS", text));
  });

  it("matches partial words", () => {
    assert.ok(matchesQuery("terra", text));
  });
});

describe("describeResults", () => {
  it("counts every post when there is no query", () => {
    assert.equal(describeResults(3, 3, " "), "3 posts");
    assert.equal(describeResults(1, 1, ""), "1 post");
  });

  it("counts matches out of the total", () => {
    assert.equal(describeResults(1, 3, "iac"), "1 of 3 posts");
  });

  it("says when nothing matches", () => {
    assert.equal(describeResults(0, 3, " k8s "), "No posts match “k8s”.");
  });
});
