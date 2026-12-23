"use client";
import Link from "next/link";
import { dayNumber, lessonForDay } from "@/lib/day";
import { SECTORS, type Lesson } from "@/lib/lessons";
import { AccountPrompt, AccountStatus } from "./Account";
import { streak, useNow, useProgress } from "@/lib/store";

type Summary = Pick<Lesson, "slug" | "title" | "sector" | "summary">;
const HEIGHTS = [[42, 22, 50, 28, 55, 30], [25, 52, 30, 48, 20, 45], [50, 28, 44, 20, 46, 25], [22, 46, 26, 54, 32, 50], [46, 20, 50, 34, 24, 48]];
const left = (i: number) => 8 + i * 16.8;

export function StarMap({ lessons }: { lessons: Summary[] }) {
  const now = useNow();
  const { done } = useProgress();
  const day = now === null ? null : dayNumber(new Date(now));
  const today = day === null ? null : lessonForDay(day);
  const finished = lessons.filter((l) => l.slug in done).length;
  const next = lessons.find((l) => !(l.slug in done));
  // People with progress continue from their own next lesson. New visitors get today's.
  const main = finished && next ? next : today;
  const days = day === null ? 0 : streak(done, day);

  return (
    <>
      <AccountPrompt />
      <section className="today">
        {today && main ? (
          <div>
            <p className="dim">{main === today || main.slug === today.slug ? "Today’s lesson" : "Continue where you left off"}</p>
            <h1>{main.title}</h1>
            <p className="lead dim">{main.summary}</p>
            <div className="row">
              <Link className="btn" href={`/learn/${main.slug}`}>{main.slug in done ? "Review lesson" : "Start lesson"}</Link>
              {main.slug !== today.slug && <Link className="link" href={`/learn/${today.slug}`}>Today’s lesson: {today.title}</Link>}
            </div>
          </div>
        ) : <div><h1>Learn AI</h1><p className="lead dim">One concept a day, in simple language.</p></div>}
        <div>
          <div className="stats">
            <div><b>{finished}/{lessons.length}</b><span>lessons learned</span></div>
            <div><b>{days}</b><span>day streak</span></div>
          </div>
          <AccountStatus />
        </div>
      </section>

      {SECTORS.map((sector, si) => {
        const group = lessons.filter((l) => l.sector === sector);
        const y = HEIGHTS[si];
        return (
          <section className="sector" key={sector}>
            <h2>{sector}</h2>
            <ol className="chart">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <polyline points={group.map((_, i) => `${left(i)},${y[i]}`).join(" ")} />
              </svg>
              {group.map((l, i) => (
                <li key={l.slug} style={{ left: `${left(i)}%`, top: `${y[i]}%` }}
                  className={`node ${l.slug in done ? "done" : ""} ${today?.slug === l.slug ? "now" : ""}`}>
                  <Link href={`/learn/${l.slug}`} title={l.summary}>
                    <i />
                    <span>{l.title}{l.slug in done && <span className="vh"> (learned)</span>}{today?.slug === l.slug && <span className="vh"> (today)</span>}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        );
      })}
    </>
  );
}
