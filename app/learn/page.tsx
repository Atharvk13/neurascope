import type { Metadata } from "next";
import { StarMap } from "@/components/StarMap";
import { LESSONS } from "@/lib/lessons";

export const metadata: Metadata = {
  title: "Learn AI",
  description: "One AI concept a day, explained in simple language.",
};

export default function Learn() {
  return <StarMap lessons={LESSONS.map(({ slug, title, sector, summary }) => ({ slug, title, sector, summary }))} />;
}
