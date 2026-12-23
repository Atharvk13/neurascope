"use client";
import { useState } from "react";
import { dayNumber } from "@/lib/day";
import type { Lesson } from "@/lib/lessons";
import { useAccount } from "@/lib/account";
import { useProgress } from "@/lib/store";

export function Quiz({ slug, quiz }: { slug: string; quiz: Lesson["quiz"] }) {
  const [tried, setTried] = useState<number[]>([]);
  const { done, complete } = useProgress();
  useAccount(); // syncs the result when signed in
  const solved = tried.includes(quiz.answer);
  const learned = slug in done;

  const choose = (i: number) => {
    setTried([...tried, i]);
    if (i === quiz.answer) complete(slug, dayNumber(new Date()));
  };

  return (
    <section className="panel">
      <h2>Quick check</h2>
      <p>{quiz.q}</p>
      {quiz.options.map((o, i) => (
        <button key={o} className={`opt ${tried.includes(i) ? (i === quiz.answer ? "right" : "wrong") : ""}`}
          disabled={solved || tried.includes(i)} onClick={() => choose(i)}>{o}</button>
      ))}
      <p role="status" className="dim">
        {solved ? `Correct. ${quiz.why} Lesson learned.`
          : tried.length ? "Not quite. Try another answer."
          : learned ? "You’ve already learned this one."
          : "Answer correctly to mark this lesson as learned."}
      </p>
    </section>
  );
}
