import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NeuraScope: AI and tech news",
    short_name: "NeuraScope",
    description: "AI and tech news, plus one AI lesson a day.",
    start_url: "/",
    display: "standalone",
    background_color: "#060a10",
    theme_color: "#060a10",
    icons: [192, 512].map((n) => ({ src: `/pwa-icon/${n}`, sizes: `${n}x${n}`, type: "image/png" })),
  };
}
