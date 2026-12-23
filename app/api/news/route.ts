import { getNews } from "@/lib/feeds";

export const revalidate = 1800;

export async function GET() {
  return Response.json(await getNews());
}
