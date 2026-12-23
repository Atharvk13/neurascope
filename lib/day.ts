import { LESSONS, type Lesson } from "./lessons";

const DAY = 86_400_000;
/** Lesson 1 is shown on this date; the course loops after the last lesson. */
const FIRST_DAY = Date.UTC(2026, 11, 23) / DAY;

/** Whole-day number for the viewer's own calendar date. */
export const dayNumber = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY;

export function lessonForDay(day: number): Lesson {
  const n = LESSONS.length;
  return LESSONS[(((day - FIRST_DAY) % n) + n) % n];
}
