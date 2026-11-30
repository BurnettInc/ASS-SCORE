/**
 * Site footer — shared across all routes. Dark, consistent with the site
 * chrome. Legal/contact links for now; the brand line sits alone under the
 * nav (the former "DETERMINISTIC RULE-BASED…" tagline was removed with the
 * result-card footer strip cleanup — owner 2026-09-23).
 */
export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-black">
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <nav
          aria-label="Footer"
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs uppercase tracking-widest text-white/50"
        >
          <a href="/privacy" className="transition hover:text-white/80">
            Privacy Policy
          </a>
          <a href="/terms" className="transition hover:text-white/80">
            Terms of Service
          </a>
          <a href="/refunds" className="transition hover:text-white/80">
            Refund Policy
          </a>
          <a href="/support" className="transition hover:text-white/80">
            Support / Contact
          </a>
        </nav>
        <div className="mt-6 flex flex-col items-center justify-center gap-2 text-[11px] uppercase tracking-widest text-white/35 sm:flex-row sm:gap-5">
          <a href="/" aria-label="A.S.S. Score home" className="transition hover:text-white/70">
            © 2026 A.S.S. Score
          </a>
        </div>
      </div>
    </footer>
  );
}