// Client-safe news types and helpers.
export type Topic = "ai" | "tech";

export type Story = {
  id: string;
  title: string;
  description: string;
  url: string;
  source: string;
  topic: Topic;
  publishedAt: string; // ISO
};

export type NewsPayload = {
  updatedAt: string;
  stories: Story[];
  offline: string[]; // sources that failed on the last refresh
};

export function timeAgo(iso: string, now: number): string {
  const min = Math.max(0, Math.round((now - Date.parse(iso)) / 60_000));
  if (min < 1) return "just now";
  if (min < 60) return `${min} min ago`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return d === 1 ? "yesterday" : `${d} days ago`;
}
