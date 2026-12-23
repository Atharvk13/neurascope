import type { Metadata } from "next";
import { StarMap } from "@/components/StarMap";
import { LESSONS } from "@/lib/lessons";

export const metadata: Metadata = {
  title: "Learn AI in simple language, one lesson a day",
  description: "30 short AI lessons in simple language, from tokenization and embeddings to RAG and AI agents, each with an example, a quiz and a video.",
};

export default function Learn() {
  return <StarMap lessons={LESSONS.map(({ slug, title, sector, summary }) => ({ slug, title, sector, summary }))} />;
}
