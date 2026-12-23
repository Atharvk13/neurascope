"use client";
import { useEffect, useRef } from "react";

/** Starfield that drifts with the pointer. It only draws when something moves. */
export function Stars() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stars = Array.from({ length: 170 }, () => ({ x: Math.random(), y: Math.random(), z: Math.random() ** 2 }));
    let [mx, my, x, y, frame] = [0, 0, 0, 0, 0];

    const draw = () => {
      frame = 0;
      x += (mx - x) * 0.08;
      y += (my - y) * 0.08;
      const { width: w, height: h } = canvas;
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        const px = (((s.x * w - x * s.z * 45) % w) + w) % w;
        const py = (((s.y * h - y * s.z * 45) % h) + h) % h;
        ctx.fillStyle = `rgb(200 222 240 / ${0.12 + s.z * 0.55})`;
        ctx.fillRect(px, py, 1 + s.z * 1.4, 1 + s.z * 1.4);
      }
      if (Math.abs(mx - x) + Math.abs(my - y) > 0.004) queue();
    };
    const queue = () => { frame ||= requestAnimationFrame(draw); };
    const resize = () => { canvas.width = innerWidth; canvas.height = innerHeight; queue(); };
    const move = (e: PointerEvent) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; queue(); };

    resize();
    addEventListener("resize", resize);
    if (!still) addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("resize", resize);
      removeEventListener("pointermove", move);
    };
  }, []);
  return <canvas ref={ref} className="stars" aria-hidden="true" />;
}
