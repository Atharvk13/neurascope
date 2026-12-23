"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function Header() {
  const path = usePathname();
  const learning = path.startsWith("/learn");
  return (
    <header className="top">
      <div className="wrap">
        <Link href="/" className="brand">
          <svg viewBox="0 0 32 32" aria-hidden="true" fill="none" strokeWidth="2">
            <circle cx="16" cy="16" r="12" stroke="#3a516b" />
            <circle cx="16" cy="16" r="6" stroke="#74d7ff" />
            <circle cx="24.5" cy="7.5" r="3.5" fill="#ffb454" />
          </svg>
          NeuraScope
        </Link>
        <nav aria-label="Main">
          <Link href="/" aria-current={path === "/" ? "page" : undefined}>News</Link>
          <Link href="/learn" aria-current={learning ? "page" : undefined}>Learn AI</Link>
        </nav>
      </div>
    </header>
  );
}
