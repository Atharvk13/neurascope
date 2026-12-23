"use client";
import { useState } from "react";
import type { Lab } from "@/lib/lessons";

export function LabPanel({ lab }: { lab: Lab }) {
  return (
    <section className="panel">
      {lab === "tokens" ? <Tokens /> : lab === "temperature" ? <Temperature /> : <Chunking />}
    </section>
  );
}

/** Simplified splitter: peels common endings, then cuts long stems. */
function split(text: string): string[] {
  return (text.match(/ ?[\p{L}\p{M}]+| ?\p{N}{1,3}|\s+|[^\s\p{L}\p{M}\p{N}]/gu) ?? []).flatMap((w) => {
    const m = w.match(/^( ?\p{L}{3,}?)(ization|ingly|ation|able|ness|ment|ing|ers?|ies|ed|ly)$/u);
    const parts = m && w.trim().length > 6 ? [m[1], m[2]] : [w];
    return parts.flatMap((p) => (p.trim().length > 8 ? (p.match(/ ?.{1,5}/gu) ?? [p]) : [p]));
  });
}

function Tokens() {
  const [text, setText] = useState("Tokenization makes unbelievable things possible!");
  const tokens = split(text);
  return (
    <>
      <h2>Try it: split some text</h2>
      <input className="field" aria-label="Text to split" value={text} maxLength={160} onChange={(e) => setText(e.target.value)} />
      <div className="tokens">{tokens.map((t, i) => <span key={i}>{t}</span>)}</div>
      <p className="dim">{text.length} characters, {tokens.length} tokens. This is a simplified splitter, so real models will cut some words differently.</p>
    </>
  );
}

const WORDS: [string, number][] = [["blue", 4], ["clear", 3.1], ["grey", 2.4], ["falling", 1.2], ["purple", 0.6]];

function Temperature() {
  const [t, setT] = useState(1);
  const exp = WORDS.map(([, s]) => Math.exp((s - WORDS[0][1]) / t));
  const sum = exp.reduce((a, b) => a + b);
  return (
    <>
      <h2>Try it: turn the dial</h2>
      <p>“The sky is…”</p>
      <label>Temperature: {t.toFixed(1)}
        <input type="range" min="0.1" max="2.5" step="0.1" value={t} onChange={(e) => setT(Number(e.target.value))} />
      </label>
      {WORDS.map(([w], i) => {
        const p = (exp[i] / sum) * 100;
        return <div className="bar" key={w}><span>{w}</span><div><i style={{ width: `${p}%` }} /></div><span>{p.toFixed(0)}%</span></div>;
      })}
      <p className="dim">The scores are made up, but the maths is the same as in a real model.</p>
    </>
  );
}

const DOC = "Staff receive 25 days of paid leave each year. Unused days can be carried over until March. Parental leave is 16 weeks at full pay. Requests should be sent to your manager four weeks ahead. Sick leave does not need approval, but tell your team before 10 am.".split(" ");

function Chunking() {
  const [size, setSize] = useState(16);
  const [wanted, setOverlap] = useState(4);
  const overlap = Math.min(wanted, size - 2);
  const chunks: string[][] = [];
  for (let i = 0; ; i += size - overlap) {
    chunks.push(DOC.slice(i, i + size));
    if (i + size >= DOC.length) break;
  }
  return (
    <>
      <h2>Try it: cut up a document</h2>
      <label>Chunk size: {size} words
        <input type="range" min="6" max="30" value={size} onChange={(e) => setSize(Number(e.target.value))} />
      </label>
      <label>Overlap: {overlap} words
        <input type="range" min="0" max="10" value={wanted} onChange={(e) => setOverlap(Number(e.target.value))} />
      </label>
      <ol className="chunks">
        {chunks.map((c, i) => (
          <li key={i}>{i > 0 && overlap > 0 && <><mark>{c.slice(0, overlap).join(" ")}</mark> </>}{c.slice(i > 0 ? overlap : 0).join(" ")}</li>
        ))}
      </ol>
      <p className="dim">{chunks.length} chunks. Highlighted words are repeated from the chunk before. Notice when the parental leave rule gets cut in half.</p>
    </>
  );
}
