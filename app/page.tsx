import type { Metadata } from "next";
import { NewsDeck } from "@/components/NewsDeck";
import { getNews } from "@/lib/feeds";

// Set explicitly: the layout's "./" becomes "/index" when the live site refreshes this page.
export const metadata: Metadata = { alternates: { canonical: "/" } };

// Rebuilt in the background at most every 30 minutes, when someone visits.
export const revalidate = 1800;

export default async function Home() {
  return <NewsDeck initial={await getNews()} />;
}
