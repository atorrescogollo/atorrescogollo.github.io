import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { Resume } from "../data/resume.ts";
import { absoluteUrl, blogPostingSchema, pageTitle, personSchema, serializeJsonLd } from "./seo.ts";

describe("pageTitle", () => {
  it("appends the site name", () => {
    assert.equal(pageTitle("CV", "Jane Doe"), "CV · Jane Doe");
  });

  it("uses the site name alone when there is no title", () => {
    assert.equal(pageTitle(undefined, "Jane Doe"), "Jane Doe");
    assert.equal(pageTitle("", "Jane Doe"), "Jane Doe");
  });
});

describe("absoluteUrl", () => {
  it("resolves paths against the site", () => {
    assert.equal(absoluteUrl("/cv/", "https://example.com"), "https://example.com/cv/");
    assert.equal(absoluteUrl("/og.png", "https://example.com/"), "https://example.com/og.png");
  });
});

describe("serializeJsonLd", () => {
  it("cannot close the surrounding script element", () => {
    const json = serializeJsonLd({ name: "</script><script>alert(1)</script>" });
    assert.ok(!json.includes("</script>"));
    assert.deepEqual(JSON.parse(json), { name: "</script><script>alert(1)</script>" });
  });
});

const resume: Resume = {
  name: "Jane Doe",
  role: "Engineer",
  headline: "Builds things.",
  location: "Madrid, Spain",
  contact: {
    email: "jane@example.com",
    phone: "+1 555 0100",
    github: "https://github.com/jane",
    linkedin: "https://www.linkedin.com/in/jane",
  },
  summary: ({ years }) => `${years} years.`,
  experience: [
    {
      role: "Engineer",
      company: "Acme",
      period: { start: "2020-01" },
      location: "Madrid, Spain",
      industry: "Things",
      responsibilities: [],
      accomplishments: [],
    },
  ],
  skills: [],
  coreSkills: [],
  education: [],
  languages: [],
  projects: [],
};

describe("personSchema", () => {
  it("describes the person and their current employer", () => {
    assert.deepEqual(personSchema(resume, "https://example.com/"), {
      "@context": "https://schema.org",
      "@type": "Person",
      name: "Jane Doe",
      jobTitle: "Engineer",
      description: "Builds things.",
      url: "https://example.com/",
      email: "mailto:jane@example.com",
      sameAs: ["https://github.com/jane", "https://www.linkedin.com/in/jane"],
      worksFor: { "@type": "Organization", name: "Acme" },
    });
  });

  it("omits the employer when there is no ongoing job", () => {
    const unemployed = { ...resume, experience: [] };
    assert.equal("worksFor" in personSchema(unemployed, "https://example.com/"), false);
  });
});

describe("blogPostingSchema", () => {
  const input = {
    title: "Title",
    description: "Description",
    url: "https://example.com/blog/post/",
    published: new Date("2024-01-15T00:00:00Z"),
    tags: ["AWS", "Terraform"],
    author: { name: "Jane Doe", url: "https://example.com/" },
  };

  it("uses the publication date as modification date by default", () => {
    const schema = blogPostingSchema(input);
    assert.equal(schema.datePublished, "2024-01-15T00:00:00.000Z");
    assert.equal(schema.dateModified, "2024-01-15T00:00:00.000Z");
    assert.equal(schema.keywords, "AWS, Terraform");
  });

  it("uses the update date when present and omits empty keywords", () => {
    const schema = blogPostingSchema({
      ...input,
      modified: new Date("2024-02-01T00:00:00Z"),
      tags: [],
    });
    assert.equal(schema.dateModified, "2024-02-01T00:00:00.000Z");
    assert.equal("keywords" in schema, false);
  });
});
