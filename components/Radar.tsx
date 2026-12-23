"use client";
import { useMemo, type PointerEvent } from "react";
import type { Story } from "@/lib/news";

const R = 180;
const MAX_H = 72;
const SWEEP_S = 9; // keep in sync with .sweep and .blip in globals.css
const radius = (hours: number) => 14 + (R - 14) * (Math.log1p(hours) / Math.log1p(MAX_H));
const RINGS: [number, string][] = [[3, "3 h"], [12, "12 h"], [24, "1 day"], [72, "3 days"]];

/** Each source has its own slice; newer stories sit nearer the centre. */
export function Radar({ stories, sources, now, selected, onSelect }: {
  stories: Story[]; sources: string[]; now: number | null; selected?: string; onSelect: (s: Story) => void;
}) {
  const slice = 360 / Math.max(1, sources.length);
  const point = (deg: number, r: number) => {
    const a = (deg * Math.PI) / 180;
    return { x: Math.sin(a) * r, y: -Math.cos(a) * r };
  };

  const blips = useMemo(() => {
    if (now === null) return [];
    return stories.flatMap((story) => {
      const hours = Math.max(0, (now - Date.parse(story.publishedAt)) / 3_600_000);
      if (hours > MAX_H) return [];
      const jitter = parseInt(story.id.slice(0, 4), 16) / 0xffff;
      const deg = (sources.indexOf(story.source) + 0.12 + jitter * 0.76) * slice;
      return [{ story, deg, ...point(deg, radius(hours)) }];
    });
  }, [stories, sources, now, slice]);

  const pick = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 400 - 200;
    const y = ((e.clientY - box.top) / box.height) * 400 - 200;
    let best = 26;
    let hit: Story | undefined;
    for (const b of blips) {
      const d = Math.hypot(b.x - x, b.y - y);
      if (d < best) { best = d; hit = b.story; }
    }
    if (hit && hit.id !== selected) onSelect(hit);
  };

  const lock = blips.find((b) => b.story.id === selected);
  return (
    <div className="radar">
      <div className="sweep" />
      <svg viewBox="-200 -200 400 400" role="img" onPointerMove={pick} onPointerDown={pick}
        aria-label={`Radar of ${blips.length} stories from the last three days. The same stories are listed below.`}>
        {sources.map((s, i) => {
          const edge = point(i * slice, R);
          const mid = (i + 0.5) * slice;
          const at = point(mid, R + 11);
          return (
            <g key={s}>
              <line className="ring" x1="0" y1="0" x2={edge.x.toFixed(2)} y2={edge.y.toFixed(2)} />
              <text className="src-label" transform={`translate(${at.x.toFixed(2)} ${at.y.toFixed(2)}) rotate(${mid > 90 && mid < 270 ? mid + 180 : mid})`}>{s}</text>
            </g>
          );
        })}
        {RINGS.map(([h]) => <circle key={h} className="ring" r={radius(h).toFixed(2)} />)}
        {blips.map((b) => (
          <circle key={b.story.id} className={`blip ${b.story.topic}`} cx={b.x} cy={b.y} r={3.6}
            style={{ animationDelay: `${(b.deg / 360) * SWEEP_S - SWEEP_S}s` }} />
        ))}
        {RINGS.slice(0, 3).map(([h, label]) => <text key={h} className="ring-label" x="4" y={(3 - radius(h)).toFixed(2)}>{label}</text>)}
        {lock && <circle className="lock" cx={lock.x} cy={lock.y} r={9} />}
      </svg>
    </div>
  );
}
