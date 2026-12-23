"use client";
import { useState } from "react";

/** Loads the YouTube player only after a click, which keeps the page fast. */
export function Video({ id, title }: { id: string; title: string }) {
  const [playing, setPlaying] = useState(false);
  if (playing) {
    return <iframe className="video" title={title} src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" />;
  }
  return (
    <button className="video" aria-label={`Play video: ${title}`} onClick={() => setPlaying(true)}>
      <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" />
      <svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="29" fill="#060a10" fillOpacity=".85" /><path d="M24 19v22l18-11z" fill="#ffb454" /></svg>
    </button>
  );
}
