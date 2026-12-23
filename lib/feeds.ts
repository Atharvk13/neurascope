import { createHash } from "node:crypto";
import { XMLParser } from "fast-xml-parser";
import type { NewsPayload, Story, Topic } from "./news";

/** Add or remove news sources here. */
const FEEDS: { source: string; url: string; topic?: Topic; techOnly?: boolean }[] = [
  { source: "TechCrunch", url: "https://techcrunch.com/category/artificial-intelligence/feed/", topic: "ai" },
  { source: "TechCrunch", url: "https://techcrunch.com/feed/" },
  { source: "The Verge", url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", topic: "ai" },
  { source: "The Verge", url: "https://www.theverge.com/rss/index.xml" },
  { source: "Ars Technica", url: "https://feeds.arstechnica.com/arstechnica/index" },
  { source: "MIT Tech Review", url: "https://www.technologyreview.com/feed/" },
  { source: "Wired", url: "https://www.wired.com/feed/tag/ai/latest/rss", topic: "ai" },
  { source: "OpenAI", url: "https://openai.com/news/rss.xml", topic: "ai" },
  { source: "Google AI", url: "https://blog.google/technology/ai/rss/", topic: "ai" },
  { source: "DeepMind", url: "https://deepmind.google/blog/rss.xml", topic: "ai" },
  { source: "Hugging Face", url: "https://huggingface.co/blog/feed.xml", topic: "ai" },
  // The Hacker News front page covers everything, so keep only tech headlines.
  { source: "Hacker News", url: "https://hnrss.org/frontpage?points=100", techOnly: true },
];

const REFRESH_SECONDS = 1800;
const MAX_AGE_MS = 14 * 86_400_000;
const PER_FEED = 20;
const MAX_STORIES = 150;

const AI_WORDS =
  /\b(AI|A\.I\.|AGI|LLMs?|GPT[-\w.]*|ChatGPT|OpenAI|Anthropic|Claude|Gemini|Copilot|DeepMind|DeepSeek|Mistral|Llama|Qwen|Hugging Face|machine learning|artificial intelligence|neural|chatbots?|deepfakes?)\b/i;
const TECH_WORDS =
  /\b(software|hardware|open[- ]source|linux|windows|mac(os|book)?|iphone|ios|android|apple|google|microsoft|amazon|aws|meta|nvidia|intel|amd|arm|risc-v|chips?|cpus?|gpus?|code|coding|programming|compilers?|kernel|database|sql\w*|postgres\w*|python|rust|javascript|typescript|java|golang|zig|c\+\+|git|github|gitlab|browser|firefox|chrome|safari|web|internet|api|server|cloud\w*|docker|kubernetes|security|encryption|vulnerabilit\w+|hack\w*|malware|privacy|robots?|startups?|apps?|computers?|computing|quantum|data|algorithms?|emulator|terminal|editor|vim|emacs|css|html|http\w*|dns|wi-?fi|usb|debian|ubuntu|nix\w*|wasm|webassembly|sdk|tech|battery|batteries|satellites?|spacex)\b/i;
const OFF_TOPIC = /^(deals?|entertainment|film|movies?|tv shows?|streaming|gift guides?|shopping|sports?|music)$/i;

const NAMED: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", hellip: "…", mdash: "—",
  ndash: "–", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”",
};

function decode(s: string): string {
  return s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (whole, code: string) => {
    if (code[0] !== "#") return NAMED[code.toLowerCase()] ?? whole;
    const n = /^#x/i.test(code) ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
    return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : "";
  });
}

function plain(raw: string): string {
  // Feeds may escape their HTML, so decode, strip tags, then decode what was inside.
  const stripped = decode(raw)
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\/?[a-z][^>]*>/gi, " ");
  return decode(stripped).replace(/\s+/g, " ").trim();
}

function shorten(s: string, max = 220): string {
  if (s.length <= max) return s;
  return s.slice(0, s.lastIndexOf(" ", max)).replace(/[\s,;:.–—-]+$/, "") + "…";
}

type Node = Record<string, unknown>;
const list = (v: unknown): unknown[] => (v == null ? [] : Array.isArray(v) ? v : [v]);
function text(v: unknown): string {
  if (v == null) return "";
  if (Array.isArray(v)) return text(v[0]);
  if (typeof v === "object") return text((v as Node)["#text"]);
  return String(v);
}

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@",
  processEntities: false, // decoded above, which avoids entity-expansion attacks
  parseTagValue: false,
});

function linkOf(item: Node): string | null {
  const links = list(item.link);
  const atom = links.find((l) => typeof l === "object" && ["alternate", undefined].includes((l as Node)["@rel"] as string));
  const raw = decode(atom ? String((atom as Node)["@href"] ?? text(atom)) : text(links[0])).trim();
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    for (const k of [...url.searchParams.keys()]) if (k.startsWith("utm_")) url.searchParams.delete(k);
    return url.href;
  } catch {
    return null;
  }
}

export function parseFeed(xml: string, feed: (typeof FEEDS)[number], now: number): Story[] {
  const doc = parser.parse(xml);
  const items = list(doc.rss?.channel?.item ?? doc.feed?.entry) as Node[];
  const stories: Story[] = [];

  for (const item of items) {
    const title = plain(text(item.title));
    const url = linkOf(item);
    const time = Date.parse(text(item.pubDate ?? item.published ?? item.updated));
    if (!title || !url || Number.isNaN(time) || now - time > MAX_AGE_MS) continue;

    const tags = list(item.category).map((c) =>
      plain(typeof c === "object" && c ? String((c as Node)["@term"] ?? text(c)) : text(c)),
    );
    const isAi = feed.topic === "ai" || AI_WORDS.test(title) || tags.some((t) => AI_WORDS.test(t));
    if (!isAi && tags.some((t) => OFF_TOPIC.test(t))) continue;
    if (feed.techOnly && !isAi && !TECH_WORDS.test(title)) continue;

    let description = plain(text(item.description ?? item.summary ?? item.content));
    if (feed.source === "Hacker News") {
      const points = description.match(/Points: (\d+)/)?.[1];
      const comments = description.match(/# Comments: (\d+)/)?.[1];
      description = `Trending on Hacker News with ${points ?? "many"} points and ${comments ?? "several"} comments. Links to ${new URL(url).hostname.replace(/^www\./, "")}.`;
    }

    stories.push({
      id: createHash("sha1").update(url).digest("hex").slice(0, 12),
      title,
      description: shorten(description),
      url,
      source: feed.source,
      topic: isAi ? "ai" : "tech",
      publishedAt: new Date(Math.min(time, now)).toISOString(),
    });
  }
  return stories.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, PER_FEED);
}

async function fetchFeed(url: string, retries = 1): Promise<string> {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; RSSReader/1.0)" },
      signal: AbortSignal.timeout(8_000),
      next: { revalidate: REFRESH_SECONDS },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } catch (err) {
    if (retries <= 0) throw err;
    await new Promise((r) => setTimeout(r, 500));
    return fetchFeed(url, retries - 1);
  }
}

export async function getNews(): Promise<NewsPayload> {
  const now = Date.now();
  const offline = new Set<string>();

  const results = await Promise.all(
    FEEDS.map(async (feed) => {
      try {
        return parseFeed(await fetchFeed(feed.url), feed, now);
      } catch (err) {
        console.warn(`[feeds] ${feed.url} failed:`, err instanceof Error ? err.message : err);
        offline.add(feed.source);
        return [];
      }
    }),
  );

  const seen = new Set<string>();
  const stories = results
    .flat()
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .filter((s) => {
      const titleKey = s.title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
      if (seen.has(s.id) || seen.has(titleKey)) return false;
      seen.add(s.id).add(titleKey);
      return true;
    })
    .slice(0, MAX_STORIES);

  // Throwing during a background refresh makes Next.js keep serving the last good
  // page. During a build there is no earlier page, so allow an empty one.
  if (!stories.length && process.env.NEXT_PHASE !== "phase-production-build") {
    throw new Error("Every news feed failed");
  }
  return { updatedAt: new Date(now).toISOString(), stories, offline: [...offline] };
}
