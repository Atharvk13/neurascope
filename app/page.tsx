import { NewsDeck } from "@/components/NewsDeck";
import { getNews } from "@/lib/feeds";

// Rebuilt in the background at most every 30 minutes, when someone visits.
export const revalidate = 1800;

export default async function Home() {
  return <NewsDeck initial={await getNews()} />;
}
