import type { Metadata, Viewport } from "next";
import { Chakra_Petch, IBM_Plex_Sans } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import { Header } from "@/components/Header";
import { Stars } from "@/components/Stars";
import { AUTHOR } from "@/lib/author";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const display = Chakra_Petch({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-display" });
const body = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-body" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "./" }, // resolves to each page's own address
  verification: { google: "iui4Czp-Scw_tSEND4Q6CFOLZdYU9XmfVtdiJB8yNig" },
  openGraph: { siteName: "NeuraScope", type: "website", locale: "en" },
  twitter: { card: "summary_large_image" },
  title: { default: "NeuraScope: AI and tech news, plus one lesson a day", template: "%s | NeuraScope" },
  description: "The latest AI and technology news on one radar, and one AI concept a day in simple language.",
  authors: [{ name: AUTHOR.name, url: AUTHOR.links[0][1] }],
  creator: AUTHOR.name,
  appleWebApp: { capable: true, title: "NeuraScope", statusBarStyle: "black" },
};
export const viewport: Viewport = { themeColor: "#060a10" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <Stars />
        <Header />
        <main className="wrap">{children}</main>
        <footer>
          <div className="wrap foot">
            <div>
              <p className="by">Built by {AUTHOR.name}</p>
              <p>Headlines and summaries belong to their publishers. Every story links to the original. <Link className="link" href="/privacy">Privacy</Link></p>
            </div>
            <ul aria-label={`Contact ${AUTHOR.name}`}>
              {AUTHOR.links.map(([label, url]) => (
                <li key={label}><a className="link" href={url} target="_blank" rel="noreferrer">{label}</a></li>
              ))}
            </ul>
          </div>
        </footer>
      </body>
    </html>
  );
}
