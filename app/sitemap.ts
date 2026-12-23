import type { MetadataRoute } from "next";
import { LESSONS } from "@/lib/lessons";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/learn", "/privacy", ...LESSONS.map((l) => `/learn/${l.slug}`)].map((path) => ({ url: SITE_URL + path }));
}
