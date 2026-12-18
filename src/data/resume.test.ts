/**
 * Invariants over the real résumé data: mistakes here fail CI instead of
 * shipping (a malformed date, a stray `**`, experience out of order…).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseYearMonth } from "../lib/dates.ts";
import { currentJob, yearsOfExperience } from "../lib/resume.ts";
import { parseEmphasis } from "../lib/text.ts";
import { type Period, resume } from "./resume.ts";

const periods: [string, Period][] = [
  ...resume.experience.map((job): [string, Period] => [`${job.role} @ ${job.company}`, job.period]),
  ...resume.education.map((edu): [string, Period] => [edu.degree, edu.period]),
];

describe("résumé data", () => {
  it("has well-formed periods that end after they start", () => {
    for (const [label, { start, end }] of periods) {
      const startDate = parseYearMonth(start);
      if (end !== undefined) {
        assert.ok(parseYearMonth(end) > startDate, `${label}: end must be after start`);
      }
    }
  });

  it("lists experience most recent first", () => {
    const starts = resume.experience.map((job) => parseYearMonth(job.period.start).getTime());
    assert.deepEqual(
      starts,
      [...starts].sort((a, b) => b - a),
    );
  });

  it("has at most one ongoing job", () => {
    const ongoing = resume.experience.filter((job) => job.period.end === undefined);
    assert.ok(ongoing.length <= 1, "only one job can lack an end date");
    assert.equal(currentJob(resume.experience), ongoing[0]);
  });

  it("uses balanced **emphasis** in every text", () => {
    const texts = [
      resume.headline,
      resume.summary({ years: 1 }),
      ...resume.experience.flatMap((job) => [...job.responsibilities, ...job.accomplishments]),
      ...resume.projects.map((project) => project.description),
    ];
    for (const text of texts) assert.doesNotThrow(() => parseEmphasis(text), text);
  });

  it("highlights only skills that are listed", () => {
    const listed = new Set(resume.skills.flatMap((group) => group.skills));
    const unknown = resume.coreSkills.filter((skill) => !listed.has(skill));
    assert.deepEqual(unknown, []);
  });

  it("links only to HTTPS URLs", () => {
    const urls = [
      resume.contact.github,
      resume.contact.linkedin,
      ...resume.projects.map((p) => p.url),
    ];
    for (const url of urls) assert.equal(new URL(url).protocol, "https:", url);
  });

  it("has a plausible email address", () => {
    assert.match(resume.contact.email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  });

  it("starts the summary with the computed years of experience", () => {
    const years = yearsOfExperience(resume.experience, new Date("2026-12-09T00:00:00Z"));
    assert.equal(years, 8);
    assert.ok(resume.summary({ years }).startsWith("8+ years"));
  });
});

describe("yearsOfExperience", () => {
  it("is zero without experience", () => {
    assert.equal(yearsOfExperience([], new Date()), 0);
  });
});
