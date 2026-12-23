"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { timeAgo, type NewsPayload, type Story } from "@/lib/news";
import { useNow, useSaved } from "@/lib/store";
import { Radar } from "./Radar";

const FILTERS = [["all", "All"], ["ai", "AI"], ["tech", "Tech"], ["saved", "Saved"]] as const;
const PAGE = 25;
const POLL_MS = 5 * 60_000;

export function NewsDeck({ initial }: { initial: NewsPayload }) {
  const [news, setNews] = useState(initial);
  const [pending, setPending] = useState<NewsPayload | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [filter, setFilter] = useState<(typeof FILTERS)[number][0]>("all");
  const [source, setSource] = useState("");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const [selectedId, setSelectedId] = useState<string>();
  const { saved, toggle } = useSaved();
  const now = useNow();

  const newsRef = useRef(news);
  useEffect(() => { newsRef.current = news; }, [news]);

  const load = useCallback(async (apply: boolean) => {
    if (apply) setStatus("loading");
    try {
      const res = await fetch("/api/news", { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      const next = (await res.json()) as NewsPayload;
      if (next.stories.length && next.updatedAt >= newsRef.current.updatedAt) {
        const known = new Set(newsRef.current.stories.map((s) => s.id));
        if (apply || !newsRef.current.stories.length) {
          setNews(next);
          setPending(null);
        } else if (next.stories.some((s) => !known.has(s.id))) {
          setPending(next); // offered as a button so the list never jumps mid-read
        }
      }
      setStatus("idle");
    } catch {
      if (apply) setStatus("error");
    }
  }, []);

  useEffect(() => {
    const poll = () => { if (!document.hidden) void load(false); };
    poll();
    const t = setInterval(poll, POLL_MS);
    document.addEventListener("visibilitychange", poll);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", poll); };
  }, [load]);

  const sources = useMemo(() => [...new Set(news.stories.map((s) => s.source))].sort(), [news]);
  const shown = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return (filter === "saved" ? saved : news.stories).filter((s) => {
      const hay = `${s.title} ${s.description} ${s.source}`.toLowerCase();
      return (filter === "saved" || filter === "all" || s.topic === filter)
        && (!source || s.source === source) && words.every((w) => hay.includes(w));
    });
  }, [news, saved, filter, source, query]);

  const radarStories = useMemo(() => shown.filter((s) => sources.includes(s.source)), [shown, sources]);
  const selected = shown.find((s) => s.id === selectedId) ?? shown[0];
  const known = new Set(news.stories.map((s) => s.id));
  const fresh = pending?.stories.filter((s) => !known.has(s.id)).length ?? 0;
  const age = (s: Story) => (now === null ? s.publishedAt.slice(0, 10) : timeAgo(s.publishedAt, now));
  const reset = () => { setFilter("all"); setSource(""); setQuery(""); };

  return (
    <>
      <section className="deck">
        <div className="deck-text">
          <div className="intro">
          <h1>AI and tech news, on your radar</h1>
          <p className="dim">Each dot is a story from the last three days. The closer it is to the centre, the newer it is. Point at a dot, or tap it, to see the story.</p>
          </div>
          <div className="readout">
            {selected ? (
              <>
                <Meta story={selected} age={age(selected)} />
                <h2>{selected.title}</h2>
                <p className="dim">{selected.description}</p>
                <div className="row"><a className="btn" href={selected.url} target="_blank" rel="noreferrer">Read the story</a></div>
              </>
            ) : <p className="dim">No stories match your filters.</p>}
          </div>
        </div>
        <Radar stories={radarStories} sources={sources} now={now} selected={selected?.id} onSelect={(s) => setSelectedId(s.id)} />
      </section>

      <section aria-labelledby="latest">
        <div className="feed-head">
          <h2 id="latest">Latest stories</h2>
          <div className="row">
            <span className="meta" role="status">
              {status === "error" ? "Couldn’t refresh. Check your connection and try again."
                : now !== null && `Updated ${timeAgo(news.updatedAt, now)}`}
              {news.offline.length > 0 && <span>Not responding: {news.offline.join(", ")}</span>}
            </span>
            <button className="btn quiet" onClick={() => load(true)} disabled={status === "loading"}>
              {status === "loading" ? "Refreshing…" : "Refresh"}
            </button>
          </div>
        </div>

        <div className="filters">
          <div className="seg" role="group" aria-label="Topic">
            {FILTERS.map(([key, label]) => (
              <button key={key} aria-pressed={filter === key} onClick={() => { setFilter(key); setLimit(PAGE); }}>
                {label}{key === "saved" && saved.length > 0 ? ` (${saved.length})` : ""}
              </button>
            ))}
          </div>
          <select className="field" aria-label="Source" value={source} onChange={(e) => setSource(e.target.value)}>
            <option value="">All sources</option>
            {sources.map((s) => <option key={s}>{s}</option>)}
          </select>
          <input className="field" type="search" aria-label="Search stories" placeholder="Search stories" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>

        {pending && fresh > 0 && (
          <button className="btn incoming" onClick={() => { setNews(pending); setPending(null); }}>
            Show {fresh} new {fresh === 1 ? "story" : "stories"}
          </button>
        )}

        {shown.length ? (
          <ul className="feed">
            {shown.slice(0, limit).map((s) => {
              const isSaved = saved.some((x) => x.id === s.id);
              return (
                <li className="story" key={s.id}>
                  <Meta story={s} age={age(s)} />
                  <div className="body">
                    <h3><a href={s.url} target="_blank" rel="noreferrer">{s.title}</a></h3>
                    {s.description && <p>{s.description}</p>}
                  </div>
                  <button className="save" aria-pressed={isSaved} aria-label={`Save “${s.title}”`} onClick={() => toggle(s)}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-5-6 5z" /></svg>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="empty">
            {filter === "saved" && !saved.length
              ? <p>Nothing saved yet. Use the bookmark next to a story to keep it here.</p>
              : <><p style={{ marginBottom: "1rem" }}>No stories match your filters.</p><button className="btn quiet" onClick={reset}>Clear filters</button></>}
          </div>
        )}
        {shown.length > limit && <div className="more"><button className="btn quiet" onClick={() => setLimit(limit + PAGE)}>Show more stories</button></div>}
      </section>
    </>
  );
}

function Meta({ story, age }: { story: Story; age: string }) {
  return (
    <div className="meta">
      <span className={`topic ${story.topic}`}>{story.topic === "ai" ? "AI" : "Tech"}</span>
      <span>{story.source}</span>
      <time dateTime={story.publishedAt}>{age}</time>
    </div>
  );
}
