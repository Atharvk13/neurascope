"use client";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { Story } from "./news";

const cache = new Map<string, { raw: string | null; value: unknown }>();
const listeners = new Set<() => void>();

function read<T>(key: string, fallback: T): T {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(key);
  } catch {
    return (cache.get(key)?.value as T) ?? fallback; // storage blocked: memory only
  }
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value as T;
  let value = fallback;
  try {
    if (raw) value = JSON.parse(raw) as T;
  } catch {}
  cache.set(key, { raw, value });
  return value;
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  window.addEventListener("storage", fn);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", fn);
  };
}

function useStored<T>(key: string, fallback: T) {
  const value = useSyncExternalStore(subscribe, () => read(key, fallback), () => fallback);
  const update = useCallback(
    (fn: (old: T) => T) => {
      const next = fn(read(key, fallback));
      const raw = JSON.stringify(next);
      cache.set(key, { raw, value: next });
      try {
        localStorage.setItem(key, raw);
      } catch {}
      listeners.forEach((l) => l());
    },
    [key, fallback],
  );
  return [value, update] as const;
}

const NO_STORIES: Story[] = [];
export function useSaved() {
  const [saved, update] = useStored("neurascope.saved", NO_STORIES);
  const toggle = (s: Story) =>
    update((old) => (old.some((o) => o.id === s.id) ? old.filter((o) => o.id !== s.id) : [s, ...old]));
  return { saved, toggle };
}

/** Lesson slug → day number it was completed on. */
const NO_PROGRESS: Record<string, number> = {};
export function useProgress() {
  const [done, update] = useStored("neurascope.done", NO_PROGRESS);
  const complete = (slug: string, day: number) => update((old) => (slug in old ? old : { ...old, [slug]: day }));
  return { done, complete };
}

export function streak(done: Record<string, number>, today: number): number {
  const days = new Set(Object.values(done));
  let d = days.has(today) ? today : today - 1; // today still counts as open
  let n = 0;
  while (days.has(d--)) n++;
  return n;
}

/** Current time, or null until the page is running in the browser. */
export function useNow(): number | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const t = setInterval(tick, 60_000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);
  return now;
}
