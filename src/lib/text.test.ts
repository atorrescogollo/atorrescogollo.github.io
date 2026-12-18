import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { displayUrl, fold, parseEmphasis, slugify, telHref } from "./text.ts";

describe("parseEmphasis", () => {
  it("returns plain text as a single segment", () => {
    assert.deepEqual(parseEmphasis("plain text"), [{ text: "plain text", strong: false }]);
  });

  it("splits strong segments and keeps surrounding whitespace", () => {
    assert.deepEqual(parseEmphasis("Led a **company-wide rebuild**, then more."), [
      { text: "Led a ", strong: false },
      { text: "company-wide rebuild", strong: true },
      { text: ", then more.", strong: false },
    ]);
  });

  it("handles emphasis at the edges and repeated emphasis", () => {
    assert.deepEqual(parseEmphasis("**a** and **b**"), [
      { text: "a", strong: true },
      { text: " and ", strong: false },
      { text: "b", strong: true },
    ]);
  });

  it("does not interpret HTML", () => {
    assert.deepEqual(parseEmphasis("**<img src=x>**"), [{ text: "<img src=x>", strong: true }]);
  });

  it("throws on unbalanced markers", () => {
    assert.throws(() => parseEmphasis("a **typo"), /Unbalanced/);
  });

  it("returns no segments for an empty string", () => {
    assert.deepEqual(parseEmphasis(""), []);
  });
});

describe("displayUrl", () => {
  it("drops the protocol, www. and trailing slashes", () => {
    assert.equal(displayUrl("https://www.linkedin.com/in/someone/"), "linkedin.com/in/someone");
    assert.equal(displayUrl("https://github.com/someone"), "github.com/someone");
  });

  it("keeps bare hosts", () => {
    assert.equal(displayUrl("https://example.com/"), "example.com");
  });
});

describe("telHref", () => {
  it("strips formatting from phone numbers", () => {
    assert.equal(telHref("+34 649 534 655"), "tel:+34649534655");
    assert.equal(telHref("(555) 010-0000"), "tel:5550100000");
  });
});

describe("fold", () => {
  it("lowercases and drops accents", () => {
    assert.equal(fold("Telefónica ÁRBOL"), "telefonica arbol");
  });
});

describe("slugify", () => {
  it("produces lowercase, URL-safe slugs", () => {
    assert.equal(slugify("Infrastructure as Code"), "infrastructure-as-code");
    assert.equal(slugify("CI/CD"), "ci-cd");
    assert.equal(slugify("  Kubernetes  "), "kubernetes");
    assert.equal(slugify("Open source"), "open-source");
  });

  it("drops accents", () => {
    assert.equal(slugify("Telefónica"), "telefonica");
    assert.equal(slugify("Álvaro"), "alvaro");
  });

  it("returns an empty string when nothing is URL-safe", () => {
    assert.equal(slugify("!!"), "");
  });
});
