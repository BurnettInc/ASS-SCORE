import { createFileRoute } from "@tanstack/react-router";
/**
 * /report/$scanId — thin proxy so the unlocked full-report dashboard lives on
 * ass-score.com. The backend's paid report is self-contained HTML (1 inline
 * style, 1 small inline script, Google Fonts only) served at
 * /api/v1/report/:scanId?token=<HMAC>; this route embeds it in a full-viewport
 * iframe so the buyer's unlocked URL sits on our domain (paywall guardrail:
 * the token is the gate, and the raw backend URL is never exposed to the
 * address bar).
 *
 * The route is reached from the /checkout/success same-session unlock (which
 * strips the reportUrl down to the proxy path) and from the emailed token'd
 * link. A missing token renders a friendly "check your email" state instead
 * of the report.
 */
export const Route = createFileRoute("/report/$scanId")({
  validateSearch: (search: Record<string, unknown>) => ({
    token: typeof search.token === "string" ? search.token : "",
  }),
  head: () => ({
    meta: [{ title: "A.S.S. Score — Full Report" }],
  }),
  component: ReportPage,
});

/** Backend origin — same convention as index.tsx / scan.$id.tsx. */
const API_BASE = "https://ass-score-production.up.railway.app";

/** Landing-page neon pill (verbatim from index.tsx — design-system contract). */
const NEON_PILL =
  "inline-flex items-center justify-center rounded-full bg-ass px-7 py-3 font-display uppercase tracking-wide text-black transition hover:bg-ass-soft active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70";

function ReportPage() {
  const { scanId } = Route.useParams();
  const { token } = Route.useSearch();

  const iframeSrc = token
    ? `${API_BASE}/api/v1/report/${encodeURIComponent(scanId)}?token=${encodeURIComponent(token)}`
    : "";

  return (
    <div className="flex min-h-dvh flex-col bg-black text-white">
      {/* ---------- Slim top bar (dark identity, no site nav) ---------- */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-white/10 bg-black px-4 sm:px-6">
        <a href="/" className="flex items-baseline" aria-label="A.S.S. Score home">
          <span className="font-display text-lg tracking-wide text-ass underline decoration-ass decoration-4 underline-offset-[7px] text-rough">
            ASS-SCORE
          </span>
          <span className="ml-1 text-xs font-light tracking-wide text-white/80">
            .com
          </span>
        </a>
        <a
          href={`/scan/${encodeURIComponent(scanId)}`}
          className="text-xs uppercase tracking-widest text-white/50 underline underline-offset-4 transition hover:text-white/90"
        >
          ← Back
        </a>
      </header>

      {/* ---------- Body ---------- */}
      {token ? (
        <iframe
          title="Your full A.S.S. report"
          src={iframeSrc}
          className="h-[calc(100dvh-3.5rem)] w-full border-0"
        />
      ) : (
        <main className="mx-auto w-full max-w-2xl px-5 py-16 text-center sm:px-8">
          <div className="rounded-2xl border border-white/10 bg-[#0a0a0a] px-6 py-12">
            <p className="font-display text-3xl uppercase tracking-wide text-white text-rough">
              This link is missing its key.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-white/60">
              Check your email for the report link — it has the key baked in.
              If you just paid and it hasn&apos;t arrived, give it a couple of
              minutes (and check spam). If it still doesn&apos;t show up, email{" "}
              <a
                href="mailto:support@ass-score.com"
                className="text-ass underline decoration-ass underline-offset-4 transition hover:brightness-110"
              >
                support@ass-score.com
              </a>{" "}
              and we&apos;ll get your link to you.
            </p>
            <a href="/" className={`${NEON_PILL} mt-7 text-sm`}>
              GO TO A.S.S. SCORE{"\u00A0"}→
            </a>
          </div>
        </main>
      )}
    </div>
  );
}