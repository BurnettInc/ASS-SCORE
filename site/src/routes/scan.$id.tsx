import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { ScoreKit, MiniAssMeter, assGlyph } from "~/components/score-kit";
import { VerdictKit, type DonkeyMessage } from "~/components/verdict-kit";
import { SiteFooter } from "../components/site-footer";
import { SiteHeader } from "../components/site-header";
import { CheckoutCta } from "../components/checkout-cta";
// SINGLE shared source for the public category taxonomy (preview pills,
// breakdown rows, examples, how-it-works). Backend keeps its own copy.
import { categoryLabel } from "~/lib/category-labels";

/**
 * Public shared-report page: /scan/<uuid>.
 *
 * The share-card and share-text links point here; before this route existed
 * they 404'd. This page renders the FREE-tier scan payload ONLY — score,
 * verdict, 7 category numbers, roast, 1–2 teasers, disclaimer — mirroring the
 * landing page's in-page result card. The full findings/receipts/fixes are the
 * PAID product and never appear here (paywall guardrail).
 *
 * Backend contract (verified live): no-token GET /api/v1/scans/:id returns
 * { id, url, score, verdict, breakdown: {<7 cats: {score}>}, roast, teasers,
 *   disclaimer, createdAt }. Unknown/malformed ids → 404 { error.code:
 *   "not_found" }. The $12 report itself is only ever delivered via the
 *   token'd /api/v1/report/:id link after checkout — no link to it here.
 */

export const Route = createFileRoute("/scan/$id")({
  head: () => ({
    meta: [{ title: "A.S.S. Score — Scan Report" }],
  }),
  component: ScanPage,
});

/** Backend origin — same convention as index.tsx (free-tier browser client). */
const API_BASE = "https://ass-score-production.up.railway.app";

/* The $12 checkout is reached via the email-capture flow in
 * ../components/checkout-cta.tsx (POST /api/v1/order-intent → Stripe link). */

/** Mandated disclaimer — verbatim, never edited, never visually optional. */
const DISCLAIMER =
  "This tool identifies writing and design patterns commonly associated with generic or templated content. It does not detect AI authorship and is not proof that any content was AI-generated.";

/** Display labels come from the SINGLE shared taxonomy module — the backend
 * keeps its own copy (src/categories.js). */


/** Landing-page neon pill (verbatim from index.tsx — design-system contract). */
const NEON_PILL =
  "inline-flex items-center justify-center rounded-full bg-ass px-7 py-3 font-display uppercase tracking-wide text-black transition hover:bg-ass-soft active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70";

interface Teaser {
  key: string;
  roast: string;
  why: string;
  fix: string;
  evidence?: string;
  kind?: string;
}

interface CategoryResult {
  score: number | null;
}

/** Public (gated) scan payload — the ONLY thing this page may render. */
interface ScanResponse {
  id: string;
  url: string;
  score: number;
  verdict: string;
  roast?: string;
  breakdown: Record<string, CategoryResult>;
  teasers?: Teaser[];
  disclaimer?: string;
  createdAt?: string;
}

type PageState =
  | { kind: "loading" }
  | { kind: "ok"; scan: ScanResponse }
  | { kind: "notfound" }
  | { kind: "error"; message: string };

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Host-only display (strip protocol + www.), e.g. https://www.foo.com → foo.com. */
function hostOnly(url: string): string {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** Filesystem-safe filename fragment (host or fallback) for the share-card
 *  download — no slashes, colons, or other path-breaking characters. */
function sanitizeFilePart(s: string): string {
  const cleaned = s.replace(/[^a-z0-9.-]/gi, "-").replace(/^[-.]+|[-.]+$/g, "").slice(0, 64);
  return cleaned || "website";
}

function labelParts(key: string): { emoji: string; text: string } {
  return { emoji: "", text: categoryLabel(key) };
}

/** Band accent colors — same ramp as the backend verdict module (green low →
 *  dark red high; higher = worse). Owner 10-point band scale (2026-10-05):
 *  90-100 BEYOND ASS, 80-89 CATASTROPHICALLY ASSY, 70-79 EXTREMELY ASSY,
 *  60-69 HEAVILY ASSY, 50-59 VERY ASSY (the hinge), 40-49 PRETTY ASSY,
 *  30-39 ASSY, 20-29 SLIGHTLY ASSY, 10-19 MOSTLY CLEAN, 0-9 CLEAN. */
function bandColor(score: number): string {
  if (score >= 90) return "#b91c1c";
  if (score >= 80) return "#dc2626";
  if (score >= 70) return "#ef4444";
  if (score >= 60) return "#f87171";
  if (score >= 50) return "#f97316";
  if (score >= 40) return "#fb923c";
  if (score >= 30) return "#eab308";
  if (score >= 20) return "#facc15";
  if (score >= 10) return "#a3e635";
  return "#4ade80";
}

/** Band index 0–9 (0 = clean … 9 = beyond ass). */
function bandIndex(score: number): number {
  if (score >= 90) return 9;
  if (score >= 80) return 8;
  if (score >= 70) return 7;
  if (score >= 60) return 6;
  if (score >= 50) return 5;
  if (score >= 40) return 4;
  if (score >= 30) return 3;
  if (score >= 20) return 2;
  if (score >= 10) return 1;
  return 0;
}

/** Reaction taglines shown next to the verdict stamp (Anton) — §6.2. */
const REACTION_TAGLINES: string[] = [
  "NICE WORK. WE BARELY ROASTED YOU.",
  "CLEAN. REFRESHINGLY BORING.",
  "SLIGHTLY ASSY. SOME ASS DETECTED.",
  "ASSY. WELL, WELL, WELL.",
  "PRETTY ASSY. WE NEED TO TALK.",
  "VERY ASSY. CONGRATULATIONS, I GUESS.",
  "HEAVILY ASSY. THIS IS A LOT.",
  "EXTREMELY ASSY. PACK IT UP.",
  "CATASTROPHICALLY ASSY. THIS IS A CRIME SCENE.",
  "BEYOND ASS. CALL SOMEBODY. ANYBODY.",
];

/** Donkey speech-bubble copy per band (Caveat l1 + Inter caps l2) — §6.3. */
const DONKEY_MESSAGES: DonkeyMessage[] = [
  { l1: "GOOD JOB.", l2: "(RARE THESE DAYS.)" },
  { l1: "NOT BAD.", l2: "(BARELY ANY ASS HERE.)" },
  { l1: "HMM.", l2: "(IT'S STARTING TO SMELL.)" },
  { l1: "WELL, WELL.", l2: "(SOME ASS HAS BEEN DETECTED.)" },
  { l1: "WE NEED TO TALK.", l2: "(SERIOUSLY.)" },
  { l1: "OK, THIS IS A LOT.", l2: "(OF ASS.)" },
  { l1: "STOP. BREATHE.", l2: "(THE SCORE ISN'T DONE GOING UP.)" },
  { l1: "YIKES.", l2: "(GET THE FIRE EXTINGUISHER.)" },
  { l1: "YIKES.", l2: "(THIS IS BAD.)" },
  { l1: "ABANDON HOPE.", l2: "(EVERYTHING IS ASS.)" },
];

function ScanPage() {
  const { id } = Route.useParams();
  const [state, setState] = useState<PageState>({ kind: "loading" });
  const [copied, setCopied] = useState(false);
  const [dlBusy, setDlBusy] = useState(false);
  const [dlError, setDlError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  /* Fetch the FREE-tier scan JSON on mount (and on retry). Malformed ids get
   * the same not-found treatment as a backend 404 — never a crash. */
  useEffect(() => {
    let cancelled = false;
    const ctrl = new AbortController();
    const to = window.setTimeout(() => ctrl.abort(), 45_000);
    async function run() {
      setState({ kind: "loading" });
      if (!UUID_RE.test(id)) {
        if (!cancelled) setState({ kind: "notfound" });
        return;
      }
      try {
        const res = await fetch(`${API_BASE}/api/v1/scans/${encodeURIComponent(id)}`, {
          headers: { accept: "application/json" },
          signal: ctrl.signal,
        });
        if (cancelled) return;
        if (res.status === 404) {
          setState({ kind: "notfound" });
          return;
        }
        if (!res.ok) {
          setState({
            kind: "error",
            message: `The scan engine hiccuped (HTTP ${res.status}). Try again in a moment.`,
          });
          return;
        }
        const scan = (await res.json()) as ScanResponse;
        if (cancelled) return;
        setState({ kind: "ok", scan });
      } catch {
        if (!cancelled) {
          setState({
            kind: "error",
            message: "Couldn't reach the scan engine. Check your connection and try again in a moment.",
          });
        }
      } finally {
        window.clearTimeout(to);
      }
    }

    run();
    return () => {
      cancelled = true;
      window.clearTimeout(to);
      ctrl.abort();
    };
  }, [id, attempt]);

  async function copyShareText(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked (e.g. insecure context) — leave the text selectable.
    }
  }

  /** Download the share card image. The dl=1 flag is what makes the backend
   *  record a 'download' event — the preview <img> above deliberately carries
   *  NO flag, so merely viewing the page never counts. Failed fetches degrade
   *  to a short inline message instead of a crash. */
  async function downloadCard(scan: ScanResponse) {
    if (dlBusy) return;
    setDlBusy(true);
    setDlError(false);
    try {
      const res = await fetch(`${API_BASE}/api/v1/scans/${scan.id}/card?dl=1`);
      if (!res.ok) throw new Error(`card fetch failed: HTTP ${res.status}`);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ass-score-${sanitizeFilePart(hostOnly(scan.url))}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch {
      setDlError(true);
      window.setTimeout(() => setDlError(false), 3000);
    } finally {
      setDlBusy(false);
    }
  }


  return (
    <div className="min-h-dvh bg-black text-white">
      <SiteHeader />

      {/* ---------- Page heading ---------- */}
      <section className="mx-auto max-w-7xl px-5 pt-10 sm:px-8">
        <p className="font-hand text-xl uppercase tracking-wide text-white/90 sm:text-2xl">
          The official verdict
        </p>
        <h1 className="mt-1 font-display text-3xl uppercase tracking-wide text-rough text-white sm:text-4xl">
          Your website, <span className="text-ass">officially roasted.</span>
        </h1>
      </section>

      {/* ---------- Loading ---------- */}
      {state.kind === "loading" && (
        <div className="mx-auto mt-14 max-w-2xl rounded-2xl border border-ass/40 bg-ass/10 px-6 py-12 text-center">
          <span className="mx-auto mb-5 block h-2.5 w-2.5 animate-pulse rounded-full bg-ass" />
          <p className="font-display text-xl uppercase tracking-wide text-ass-soft">
            Roasting…
          </p>
          <p className="mt-3 text-sm text-white/60">
            Fetching the free-tier report. Give it a moment.
          </p>
        </div>
      )}

      {/* ---------- Not found ---------- */}
      {state.kind === "notfound" && (
        <div className="mx-auto mt-14 max-w-2xl rounded-2xl border border-red-400/40 bg-red-400/10 px-6 py-12 text-center">
          <p className="font-display text-3xl uppercase tracking-wide text-white">
            This scan doesn&apos;t exist.
          </p>
          <p className="mt-3 text-sm text-white/60">
            The link may be mistyped, or that scan was never run. Roast your own
            website instead — it only takes 30 seconds.
          </p>
          <p className="mt-3 text-sm text-white/60">
            Need a hand? Email{" "}
            <a
              href="mailto:support@ass-score.com"
              className="text-ass underline decoration-ass underline-offset-4 transition hover:brightness-110"
            >
              support@ass-score.com
            </a>
            .
          </p>
          <a href="/" className={`${NEON_PILL} mt-7 text-sm`}>
            GET MY A.S.S. SCORE{"\u00A0"}→
          </a>
        </div>
      )}

      {/* ---------- Other errors ---------- */}
      {state.kind === "error" && (
        <div className="mx-auto mt-14 max-w-2xl rounded-2xl border border-red-400/40 bg-red-400/10 px-6 py-12 text-center">
          <p className="font-display text-3xl uppercase tracking-wide text-white">
            Something went wrong.
          </p>
          <p className="mt-3 text-sm text-white/60">{state.message}</p>
          <p className="mt-3 text-sm text-white/60">
            Still stuck? Email{" "}
            <a
              href="mailto:support@ass-score.com"
              className="text-ass underline decoration-ass underline-offset-4 transition hover:brightness-110"
            >
              support@ass-score.com
            </a>
            .
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setAttempt((n) => n + 1)}
              className={`${NEON_PILL} text-sm`}
            >
              TRY AGAIN
            </button>
            <a
              href="/"
              className="rounded-full border border-white/15 px-7 py-3 font-display text-sm uppercase tracking-wide text-white/70 transition hover:border-white/40 hover:text-white"
            >
              ROAST MY SITE
            </a>
          </div>
        </div>
      )}

      {/* ---------- The free-tier report card (mirror of the landing result
              card) — score, verdict, 7 category numbers, roast, 1–2 teaser
              findings (free preview), share-card preview, $12 CTA, disclaimer.
              NO full-report content: no receipts/fixes/priorities/worst page. */}
      {state.kind === "ok" && (() => {
        const { scan } = state;
        const accent = bandColor(scan.score);
        const teasers = Array.isArray(scan.teasers)
          ? scan.teasers.filter((t) => t && t.kind !== "clean")
          : [];
        const cardUrl = `${API_BASE}/api/v1/scans/${scan.id}/card`;
        // Client-built share text — byte-identical to the backend format
        // (`My website got an A.S.S. Score of ${publicScore}/100 ...`); the API
        // returns scan.score AS the public score (higher = worse, 0 = clean),
        // so no /share fetch is needed to build it.
        const shareText = `My website got an A.S.S. Score of ${scan.score}/100 (low is good). Check yours at ass-score.com`;

        return (
          <div
            className="result-card mx-auto mt-12 w-full max-w-[1280px] text-left"
            style={{ "--band": accent } as CSSProperties}
          >
            {/* 1. header rules */}
            <div className="rc-hdr">
              <div>
                <div className="rc-wordmark text-rough">A.S.S. Score</div>
                <div className="rc-tag">The official website suck-o-meter</div>
              </div>
              <div className="rc-host">ASS-SCORE.COM</div>
            </div>

            {/* 2. scan row — host-only URL + scan-your-own CTA */}
            <div className="rc-scanrow">
              <div>
                <span className="rc-who">Scanned →</span>{" "}
                <span className="rc-urlwrap">
                  <span className="rc-url">{hostOnly(scan.url)}</span>
                  <svg
                    className="rc-urline"
                    viewBox="0 0 150 12"
                    fill="none"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M3 9 C 25 3, 55 11, 80 7 S 130 3, 147 8"
                      stroke="#d4f000"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M8 10 C 35 5, 65 12, 95 8 S 138 5, 150 9"
                      stroke="#d9ff3d"
                      strokeWidth="2"
                      strokeLinecap="round"
                      opacity=".8"
                    />
                  </svg>
                </span>
              </div>
              <a href="/" className="rc-ghost">
                ↻ Scan your own site
              </a>
            </div>

            {/* 3. score hero — score kit (left) + verdict kit (right) */}
            <div className="rc-hero">
              <div className="rc-scorekit">
                <ScoreKit score={scan.score} accent={accent} />
                <div className="rc-verdictrow">
                  <span
                    className="rc-stamp"
                    style={{ background: accent, boxShadow: `0 0 0 2px #000, 0 0 0 4px ${accent}` }}
                  >
                    {scan.verdict}
                  </span>
                  <span className="rc-reaction">
                    {REACTION_TAGLINES[bandIndex(scan.score)]}
                    {scan.score >= 75 && <span className="rc-ex"> !!</span>}
                  </span>
                </div>
              </div>
              <VerdictKit
                score={scan.score}
                verdict={scan.verdict}
                accent={accent}
                donkey={DONKEY_MESSAGES[bandIndex(scan.score)]}
              />
            </div>

            {/* 4. roast pull-quote */}
            {typeof scan.roast === "string" && scan.roast !== "" && (
              <div className="rc-roast">
                <div className="rc-roast-inner">
                  <p className="rc-qtext">{scan.roast}</p>
                  <p className="rc-qattr">— The A.S.S. panel of judgment</p>
                </div>
              </div>
            )}

            {/* 5. $12 CTA band — the free/paid line before the breakdown */}
            <div className="rc-cta">
              <div className="rc-nudge">Psst — the good stuff is down there ↓</div>
              <div className="rc-pillwrap">
                <svg
                  className="rc-ellipse"
                  viewBox="0 0 460 120"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <ellipse
                    cx="230"
                    cy="60"
                    rx="225"
                    ry="52"
                    stroke="#ff3d8e"
                    strokeWidth="5"
                    fill="none"
                    transform="rotate(-3 230 60)"
                  />
                </svg>
                <CheckoutCta scanId={scan.id} variant="pill" />
              </div>

            </div>

            {/* 6. breakdown — 7 directional ass-meter rows (numbers only) */}
            <div className="rc-bd">
              <div className="rc-bdhead">
                <span className="rc-bdt text-rough">
                  THE BREAKDOWN
                  <svg viewBox="0 0 300 12" preserveAspectRatio="none" aria-hidden="true">
                    <path
                      d="M3 9 C 50 3, 150 10, 297 6"
                      stroke="#d4f000"
                      strokeWidth="5"
                      fill="none"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                <span className="rc-bds">7 CATEGORIES · ZERO MERCY</span>
              </div>
              <div className="rc-bdscale">0 = CLEAN · 100 = MAX ASS</div>
              <div className="rc-bdrows">
                {Object.entries(scan.breakdown).map(([key, catRes]) => {
                  const { text } = labelParts(key);
                  const skipped = catRes.score === null || catRes.score === undefined;
                  const c = skipped ? null : bandColor(catRes.score as number);
                  const g = assGlyph(catRes.score);
                  return (
                    <div className="rc-bdrow" key={key}>
                      <span className="rc-ico" style={c ? { backgroundColor: c } : undefined} aria-hidden="true" />
                      <span className="rc-lab">{text}</span>
                      {skipped ? (
                        <span className="rc-skip">NOT SCANNED</span>
                      ) : (
                        <MiniAssMeter score={catRes.score} accent={c as string} />
                      )}
                      <span className="rc-val" style={c ? { color: c } : undefined}>
                        {skipped ? "—" : catRes.score}
                      </span>
                      <span className="rc-glyph" style={g.color ? { color: g.color, fontWeight: 800 } : undefined}>
                        {g.glyph}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 7. teasers — the ONLY findings on this page, labeled free preview */}
            {teasers.length > 0 && (
              <div className="rc-findings">
                <div className="rc-fh text-rough">
                  What&apos;s actually wrong <span className="rc-slash">//</span>
                </div>
                <div className="rc-fsub">Free preview — unlock the full report for $12.</div>
                {teasers.map((t, i) => (
                  <div key={t.key}>
                    {i > 0 && (
                      <div className="rc-fsep">
                        <span>Free sample №{i} · That&apos;s the free one. The rest is locked.</span>
                      </div>
                    )}
                    <div className="rc-fitem">
                      <span className="rc-fchip">{categoryLabel(t.key)}</span>
                      <div className="rc-frow">
                        <span className="rc-ftag rc-ftag-roast">THE ROAST</span>
                        <p className="rc-roastline">{t.roast}</p>
                      </div>
                      {t.why && (
                        <div className="rc-frow">
                          <span className="rc-ftag rc-ftag-why">WHY IT MATTERS</span>
                          <p className="rc-whyline">{t.why}</p>
                        </div>
                      )}
                      {t.fix && (
                        <div className="rc-frow">
                          <span className="rc-ftag rc-ftag-fix">HOW TO FIX IT</span>
                          <p className="rc-fixline">{t.fix}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 8. locked strip — the free/paid line */}
            <div className="rc-lock">
              <div className="rc-hazard" />
              <div className="rc-lock-inner">
                <div className="rc-lt">
                  <svg width="34" height="40" viewBox="0 0 34 40" fill="none" aria-hidden="true">
                    <path
                      d="M8 18 V11 a9 9 0 0 1 18 0 V18"
                      stroke="#ffffff"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                    />
                    <rect x="5" y="18" width="24" height="19" rx="5" stroke="#ffffff" strokeWidth="4.5" />
                  </svg>
                  <span className="rc-lt-txt text-rough">
                    The rest of the roast is behind this lock
                  </span>
                </div>
                <div className="rc-bars">
                  <i style={{ width: 250 }} />
                  <i style={{ width: 330 }} />
                  <i style={{ width: 210 }} />
                </div>
                <div>
                  <CheckoutCta scanId={scan.id} variant="lock" />
                </div>
                <div className="rc-footnote">(One-time. No subscription. We&apos;re not monsters.)</div>
              </div>
              <div className="rc-hazard" />
            </div>

            {/* 9. share — card preview + share text + download. The full report
              is a PAID product delivered by token'd link after checkout; the
              free page never links to it directly. The preview <img> carries NO
              dl flag (uncounted); only the download button's dl=1 fetch and the
              copy-intent /share fetch record card_events. */}
            <div className="rc-share">
              <div className="rc-sharepreview">
                <svg
                  className="rc-frame"
                  viewBox="0 0 440 330"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M14 20 C 60 8, 180 12, 260 10 C 360 8, 420 14, 428 40 C 434 90, 428 200, 424 270 C 420 310, 330 320, 220 322 C 110 324, 30 316, 16 280 C 8 240, 10 90, 14 20 Z"
                    stroke="rgba(255,255,255,.75)"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
                <img src={cardUrl} alt={`A.S.S. Score share card for ${hostOnly(scan.url)}`} />
                <div className="rc-cap">Screenshot this. Humiliate your friends.</div>
              </div>
              <div className="rc-sharetxt">
                <h3 className="text-rough">Share the shame</h3>
                <div className="rc-snote">The share card is free. The shame is unlimited.</div>
                <div className="rc-box">{shareText}</div>
                <div className="rc-btns">
                  <button
                    type="button"
                    onClick={() => {
                      copyShareText(shareText);
                      // Fire-and-forget: tells the backend a share-text copy
                      // happened — exactly one 'share' event per copy intent.
                      // Never blocks the UI or the clipboard write.
                      fetch(`${API_BASE}/api/v1/scans/${scan.id}/share`).catch(() => {});
                    }}
                    className="rc-ghost"
                  >
                    {copied ? "✓ Copied!" : "Copy share text"}
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadCard(scan)}
                    className="rc-ghost"
                  >
                    {dlBusy ? "Saving…" : dlError ? "Screenshot it instead" : "Download card"}
                  </button>
                  <a href="/" className="rc-ghost">
                    ↻ Scan your own site
                  </a>
                </div>
              </div>
            </div>

            {/* 10. disclaimer — mandated, verbatim, never visually optional */}
            <p className="rc-disc">{DISCLAIMER}</p>

          </div>
        );
      })()}
    <SiteFooter />
    </div>
  );
}