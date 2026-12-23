import type { NextRequest } from "next/server";
import { dayNumber, lessonForDay } from "@/lib/day";
import { LESSONS } from "@/lib/lessons";

/** /api/lesson, /api/lesson?date=2026-12-25 or /api/lesson?slug=rag */
export function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("slug");
  if (slug) {
    const lesson = LESSONS.find((l) => l.slug === slug);
    return lesson ? Response.json(lesson) : Response.json({ error: "Unknown lesson" }, { status: 404 });
  }
  const date = req.nextUrl.searchParams.get("date") ?? new Date().toISOString().slice(0, 10);
  const [y, m, d] = date.split("-").map(Number);
  const parsed = new Date(y, m - 1, d);
  if (!/^\d{4}-\d\d-\d\d$/.test(date) || parsed.getMonth() !== m - 1 || parsed.getDate() !== d) {
    return Response.json({ error: "Use date=YYYY-MM-DD" }, { status: 400 });
  }
  return Response.json({ date, ...lessonForDay(dayNumber(parsed)) });
}
