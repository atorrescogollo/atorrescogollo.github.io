import type { Job } from "../data/resume.ts";
import { monthsBetween, parseYearMonth } from "./dates.ts";

/** Full years since the earliest job started. Computed at build time so it never goes stale. */
export function yearsOfExperience(experience: readonly Job[], now: Date): number {
  if (experience.length === 0) return 0;
  const firstStart = Math.min(
    ...experience.map((job) => parseYearMonth(job.period.start).getTime()),
  );
  return Math.max(0, Math.floor(monthsBetween(new Date(firstStart), now) / 12));
}

/** The ongoing job, if any. */
export function currentJob(experience: readonly Job[]): Job | undefined {
  return experience.find((job) => job.period.end === undefined);
}
