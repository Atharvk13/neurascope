// Verifies every lesson's video and article link. Run: npm run check:links
import { readFileSync } from "node:fs";
const src = readFileSync(new URL("../lib/lessons.ts", import.meta.url), "utf8");
const videos = [...src.matchAll(/video: \["([\w-]{11})", "(.*?)"/g)].map((m) => ({
  url: `https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${m[1]}`, title: m[2],
}));
const reads = [...src.matchAll(/read: \["(https?:[^"]+)"/g)].map((m) => ({ url: m[1] }));
const queue = [...videos, ...reads];
const total = queue.length;
let bad = 0;
await Promise.all(Array.from({ length: 8 }, async () => {
  for (let j; (j = queue.shift()); ) {
    try {
      const r = await fetch(j.url, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(20_000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      if (j.title) {
        const { title } = await r.json();
        if (title !== j.title) throw new Error(`title is now "${title}"`);
      }
    } catch (e) { bad++; console.log(`BAD ${j.url} ${e.message}`); }
  }
}));
console.log(`${total - bad}/${total} links OK (${videos.length} videos, ${reads.length} articles)`);
process.exit(bad ? 1 : 0);
