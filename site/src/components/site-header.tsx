/**
 * Site header — shared across ALL routes (index, scan/$id, how-it-works,
 * about, examples). Single source of truth for the header chrome so every
 * page renders identical output: same logo (font-display tier-1 + text-rough),
 * same h-16 bar, same desktop nav, same hamburger + mobile panel.
 *
 * Extracted 2026-10-06 (header-sync) verbatim from src/routes/index.tsx
 * (canonical markup), with focus-visible a11y classes applied to every
 * desktop link (index/scan already had them; about/how-it-works did not —
 * unifying them is the point). No active-link highlighting, matching the
 * site-wide behavior. See TYPOGRAPHY.md for the type-system contract.
 */
import { useState } from "react";

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="relative z-20 border-b border-white/10">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        {/* Logo */}
        <a
          href="/"
          className="flex items-baseline"
          aria-label="A.S.S. Score home"
        >
          <span className="font-display text-xl tracking-wide text-ass underline decoration-ass decoration-4 underline-offset-[7px] text-rough sm:text-2xl">
            ASS-SCORE
          </span>
          <span className="ml-1 text-sm font-light tracking-wide text-white/80 sm:text-base">
            .com
          </span>
        </a>
        {/* Center links (desktop) */}
        <nav className="hidden items-center gap-8 text-sm font-medium text-white lg:flex">
          <a
            href="/how-it-works"
            className="transition hover:text-white/60 focus:outline-none focus-visible:text-white/60"
          >
            How It Works
          </a>
          <a
            href="/examples"
            className="transition hover:text-white/60 focus:outline-none focus-visible:text-white/60"
          >
            Examples
          </a>
          <a
            href="/about"
            className="transition hover:text-white/60 focus:outline-none focus-visible:text-white/60"
          >
            About
          </a>
        </nav>
        {/* Right: hamburger */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-lg border border-white/15 text-white transition hover:border-white/40 lg:hidden"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              {menuOpen ? (
                <path
                  d="M3 3L15 15M15 3L3 15"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              ) : (
                <>
                  <path d="M2 4H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <path d="M2 9H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <path d="M2 14H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>
      {/* Mobile nav panel */}
      {menuOpen && (
        <nav className="flex flex-col gap-1 border-t border-white/10 px-5 py-4 lg:hidden">
          <a
            href="/how-it-works"
            onClick={() => setMenuOpen(false)}
            className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-white transition hover:bg-white/10"
          >
            How It Works
          </a>
          <a
            href="/examples"
            onClick={() => setMenuOpen(false)}
            className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-white transition hover:bg-white/10"
          >
            Examples
          </a>
          <a
            href="/about"
            onClick={() => setMenuOpen(false)}
            className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-white transition hover:bg-white/10"
          >
            About
          </a>
        </nav>
      )}
    </header>
  );
}