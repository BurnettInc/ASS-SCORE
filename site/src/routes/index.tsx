import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { ScoreKit, MiniAssMeter, assGlyph } from "~/components/score-kit";
import { VerdictKit, type DonkeyMessage } from "~/components/verdict-kit";
import { SiteFooter } from "../components/site-footer";
import { SiteHeader } from "../components/site-header";
import { CheckoutCta } from "../components/checkout-cta";
// SINGLE shared source for the public category taxonomy (preview pills,
// breakdown rows). The backend keeps its own copy — src/categories.js.
import { categoryLabel } from "~/lib/category-labels";

export const Route = createFileRoute("/")({
  // Homepage social share meta — Open Graph + Twitter Card (owner 2026-10-01).
  // The og:image / twitter:image is the 1200×630 brand card as a flattened
  // JPEG (ass-score-card.jpg, converted from the RGBA PNG 2026-10-14 — X's
  // card pipeline fails on alpha-channel PNGs). Absolute URLs required —
  // social crawlers fetch them directly.
  head: () => ({
    meta: [
      { property: "og:title", content: "A.S.S. Score — Is your website A.S.S.?" },
      {
        property: "og:description",
        content:
          "Get your A.S.S. Score and find out exactly how badly your website sucks. Deterministic, rule-based content analysis. No AI models.",
      },
      { property: "og:image", content: "https://ass-score-production.up.railway.app/assets/ass-score-card.jpg" },
      { property: "og:url", content: "https://www.ass-score.com/" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "A.S.S. Score — Is your website A.S.S.?" },
      {
        name: "twitter:description",
        content:
          "Get your A.S.S. Score and find out exactly how badly your website sucks. Deterministic, rule-based content analysis. No AI models.",
      },
      { name: "twitter:image", content: "https://ass-score-production.up.railway.app/assets/ass-score-card.jpg" },
    ],
  }),
  component: Home,
});

/* ------------------------------------------------------------------ */
/* Scan API contract                                                    */
/* ------------------------------------------------------------------ */

/**
 * Live backend origin. The site is the FREE-tier browser client: it POSTs a
 * URL, shows the score + a 1–2 finding teaser, and links out to the report,
 * the share card, and the $12 checkout. The backend enforces its own per-IP
 * daily rate cap (3/day) — this page never hard-caps rescans client-side.
 */
const API_BASE = "https://ass-score-production.up.railway.app";

/* The $12 checkout is reached via the email-capture flow in
 * ../components/checkout-cta.tsx (POST /api/v1/order-intent → Stripe link). */

interface Insight {
  roast: string;
  why: string;
  fix: string;
  evidence?: string;
}

/**
 * NEW gated backend shape (tier paywall): the API pre-computes 1–2 teaser
 * findings in the full three-layer format and returns them in the top-level
 * `teasers` array. The free breakdown then carries only a numeric score
 * (+ optional skip note) — no findings/insights. When this field is present,
 * the client uses it verbatim instead of deriving teasers from insights.
 */
interface Teaser {
  key: string;
  roast: string;
  why: string;
  fix: string;
  evidence?: string;
  /** Backend teaser marker: "clean" = compliment. Never rendered as a free
   *  sample — the client drops these (defense in depth for the problem-only
   *  rule). Negative findings carry no kind key. */
  kind?: string;
}

interface CategoryResult {
  score: number | null;
  findings?: string[];
  insights?: Insight[];
  note?: string;
}

interface ScanResponse {
  id: string;
  url: string;
  score: number;
  verdict: string;
  roast?: string;
  createdAt?: string;
  breakdown: Record<string, CategoryResult>;
  teasers?: Teaser[];
}


interface ScanError {
  kind: "bad_request" | "rate_limit" | "server" | "network";
  message: string;
  resetAt?: string;
}

/**
 * Band accent colors — same ramp as the backend verdict module (green low →
 * dark red high; higher = worse). Owner 10-point band scale (2026-10-05):
 * 90–100 BEYOND ASS, 80–89 CATASTROPHICALLY ASSY, 70–79 EXTREMELY ASSY,
 * 60–69 HEAVILY ASSY, 50–59 VERY ASSY (the hinge), 40–49 PRETTY ASSY,
 * 30–39 ASSY, 20–29 SLIGHTLY ASSY, 10–19 MOSTLY CLEAN, 0–9 CLEAN.
 */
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

/** Per-category chip color; skipped modules (null score) render as "—". */
function catColor(score: number | null): string {
  return score === null ? "#ffffff66" : bandColor(score);
}

/** Same discipline as the scan API: only http(s) URLs with a host pass. */
function looksLikeUrl(raw: string): boolean {
  try {
    const u = new URL(raw.trim());
    return (u.protocol === "http:" || u.protocol === "https:") && !!u.hostname;
  } catch {
    return false;
  }
}

/**
 * Prepend https:// when the user types a bare domain (example.com, www.example.com,
 * with or without a path/port) so a scheme isn't required. Inputs already carrying
 * a scheme (http://, https://, or anything else) pass through untouched.
 */
function normalizeScanUrl(raw: string): string {
  const t = raw.trim();
  if (!t || /^[a-z][a-z0-9+.-]*:\/\//i.test(t)) return t;
  return `https://${t}`;
}

/** Host-only display (strip protocol + www.), e.g. https://www.foo.com → foo.com. */
function hostOnly(url: string): string {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** Return a category label via the shared taxonomy module. Labels are the
 *  official display strings (no emoji prefix anymore), so emoji is always ""
 *  and text is the full label; kept as a function for call-site parity. */
function labelParts(key: string): { emoji: string; text: string } {
  return { emoji: "", text: categoryLabel(key) };
}

/** Smooth-scroll to the URL scan input and focus it (used by every CTA). */
function scrollToScan() {
  const el = document.querySelector('input[aria-label="Website URL to scan"]');
  el?.scrollIntoView({ behavior: "smooth", block: "center" });
  window.setTimeout(() => el?.focus({ preventScroll: true }), 700);
}

const NEON_PILL =
  "inline-flex items-center justify-center rounded-full bg-ass px-7 py-3 font-display uppercase tracking-wide text-black transition hover:bg-ass-soft active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70";

/**
 * Free-tier teaser picker (client-side fallback when the API sends no teasers
 * — mirrors the backend PROBLEM-ONLY rule): deterministically the two
 * HIGHEST-scoring WATCH-and-above categories (score >= 25) that carry a
 * non-clean insight (higher = worse, so these are the most damning findings;
 * ties broken by category key), one insight each, never more. A clean
 * (compliment) insight is never sampled, exactly like the backend. Everything
 * else stays behind the $12 report.
 */
function pickTeasers(scan: ScanResponse): { key: string; label: string; insight: Insight }[] {
  const withInsights = Object.entries(scan.breakdown)
    .filter(
      ([, cat]) =>
        Array.isArray(cat.insights) &&
        cat.insights.some((ins) => ins && (ins as { kind?: string }).kind !== "clean") &&
        Number.isFinite(Number(cat.score)) &&
        cat.score !== null &&
        Number(cat.score) >= 25,
    )
    .sort((a, b) => {
      if (Number(a[1].score) !== Number(b[1].score)) return Number(b[1].score) - Number(a[1].score);
      return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0;
    });
  return withInsights.slice(0, 2).map(([key, cat]) => ({
    key,
    label: categoryLabel(key),
    insight: cat.insights!.find((ins) => (ins as { kind?: string }).kind !== "clean")!,
  }));
}

/**
 * DUAL-MODE teaser resolution (tier-paywall compatibility):
 *  - NEW gated backend: the API response carries `teasers` (already in the
 *    full three-layer format) — use them verbatim, dropping any `kind:
 *    'clean'` teaser (problem-only rule: the "WHAT'S ACTUALLY WRONG" section
 *    never shows a compliment, even if a misconfigured backend sends one).
 *  - Current un-gated backend: no `teasers` field — fall back to the legacy
 *    client-side derivation from breakdown insights.
 * Both modes return the same { key, label, insight } shape the teaser section
 * renders, so the page works against either backend with no other changes.
 */
function resolveTeasers(scan: ScanResponse): { key: string; label: string; insight: Insight }[] {
  if (Array.isArray(scan.teasers) && scan.teasers.length > 0) {
    return (scan.teasers ?? [])
      .filter((t) => t && t.kind !== "clean")
      .map((t) => ({
        key: t.key,
        label: categoryLabel(t.key),
        insight: { roast: t.roast, why: t.why, fix: t.fix, evidence: t.evidence },
      }));
  }
  return pickTeasers(scan);
}

function domainSlug(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "").replace(/\./g, "-");
  } catch {
    return "website";
  }
}

/* ------------------------------------------------------------------ */
/* Band → copy maps (DESIGN-SPEC §6.2/§6.3) — all DERIVED from score    */
/* ------------------------------------------------------------------ */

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


/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */
function Home() {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [scan, setScan] = useState<ScanResponse | null>(null);
  const [error, setError] = useState<ScanError | null>(null);
  const [copied, setCopied] = useState(false);

  /** Ref to the rendered result card — scrolled into view when a scan completes. */
  const resultRef = useRef<HTMLDivElement>(null);

  /**
   * Homepage view tracking — silent beacon (backlog db64a1c9). Fires once
   * after hydration, client-only (never in SSR); the backend filters bots
   * (recorded separately in the bot ledger) and dedups per IP (30s). Sends
   * the referrer (document.referrer) when present — trimmed + capped at 500
   * client-side, server-side sanitized again — and the webdriver flag
   * (headless/automation signal) so the backend can prove views are humans.
   * keepalive lets it finish even on navigation; every failure is swallowed —
   * the page must never notice.
   */
  useEffect(() => {
    const referrer = document.referrer.trim().slice(0, 500);
    const body: Record<string, string | boolean> = { path: window.location.pathname };
    if (referrer !== "") body.ref = referrer;
    if (navigator.webdriver === true) body.webdriver = true;
    // UTM campaign attribution (owner 2026-10-15): the landing URL's ?utm_*
    // params ride IN the URL — not the Referer header — so attribution
    // survives in-app browsers that strip referrers. Only non-empty values
    // are sent (never empty keys); the backend sanitizes + caps them again.
    const utmParams = new URLSearchParams(window.location.search);
    const utmSource = utmParams.get("utm_source");
    const utmMedium = utmParams.get("utm_medium");
    const utmCampaign = utmParams.get("utm_campaign");
    if (utmSource) body.utm_source = utmSource;
    if (utmMedium) body.utm_medium = utmMedium;
    if (utmCampaign) body.utm_campaign = utmCampaign;
    fetch(`${API_BASE}/api/v1/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      keepalive: true,
    }).catch(() => {});
  }, []);

  
  /* When a new scan result lands, scroll the result card into view — the
     completion signal for the form (the card renders ~1-2 viewports below the
     hero; without this, the visitor sees an unchanged form and clicks again).
     Fires only when `scan` transitions to truthy; initial load has no result,
     so the null guard on the ref covers it. */
  useEffect(() => {
    if (scan) {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [scan]);

  /** POST the URL to the live scan engine; every failure is a friendly line. */
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    // Defense-in-depth: never fire a second request while one is in flight.
    if (busy) return;
    if (scan) {
      // A result is already on screen — “RESULT READY ↓” anchors back to it
      // instead of burning another scan on a deterministic engine.
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const trimmed = url.trim();
    const normalized = normalizeScanUrl(trimmed);
    if (!looksLikeUrl(normalized)) {
      setError({ kind: "bad_request", message: "Enter a full URL that starts with http:// or https:// — e.g. https://your-website.com" });
      return;
    }
    setError(null);
    setScan(null);
    setCopied(false);
    setBusy(true);
    try {
      const ctrl = new AbortController();
      const to = window.setTimeout(() => ctrl.abort(), 60_000);
      let res: Response;
      try {
        res = await fetch(`${API_BASE}/api/v1/scan`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ url: normalized }),
          signal: ctrl.signal,
        });
      } finally {
        window.clearTimeout(to);
      }

      if (res.status === 429) {
        const body = (await res.json().catch(() => ({}))) as { error?: { message?: string; resetAt?: string } };
        setError({
          kind: "rate_limit",
          message: body.error?.message ?? "Daily free-scan limit reached. New free scans open up after the daily reset.",
          resetAt: body.error?.resetAt,
        });
        return;
      }
      if (res.status === 400) {
        const body = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
        setError({
          kind: "bad_request",
          message:
            body.error?.message && body.error.message !== "Invalid request"
              ? body.error.message
              : "That URL didn't pass the scan guard. Make sure it's a public http(s) page.",
        });
        return;
      }
      if (!res.ok) {
        // Surface the backend's real message when it provides one (422 parse
        // failures and 502 fetch failures carry actionable target-side text);
        // otherwise map by status before falling back to the generic line.
        const body = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
        let message: string;
        if (body.error?.message) {
          message = body.error.message;
        } else if (res.status === 422) {
          message = "That URL isn't a readable HTML page.";
        } else if (res.status === 502) {
          message = "Couldn't load that site — check the URL and try again.";
        } else {
          message = `The scan engine hiccuped (HTTP ${res.status}). Try again in a moment.`;
        }
        setError({ kind: "server", message });
        return;
      }

      const scanData = (await res.json()) as ScanResponse;
      setScan(scanData);
      // Share text is built client-side below (mirrors the backend template
      // exactly). The backend /share endpoint is fetched fire-and-forget ONLY
      // when the visitor actually copies the text (see copyShareText) — that
      // fetch IS the share-tracking KPI, so page loads never register false shares.
    } catch {
      setError({
        kind: "network",
        message: "Couldn't reach the scan engine. Check your connection and try again in a moment.",
      });
    } finally {
      setBusy(false);
    }
  }

  /** Free rescan loop: clear the result and let them type the next URL. */
  function resetScan() {
    setScan(null);
    setError(null);
    setBusy(false);
    setCopied(false);
    setUrl("");
    scrollToScan();
  }

  async function downloadCard(cardUrl: string) {
    // dl=1 marks this as a REAL download for the backend's card_events
    // ledger (preview <img>/examples embeds never carry it). The marker
    // never changes the PNG bytes — the card route reads it only for tracking.
    const url = cardUrl.includes("?") ? `${cardUrl}&dl=1` : `${cardUrl}?dl=1`;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`card ${res.status}`);
      const blob = await res.blob();
      const href = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = href;
      a.download = `ass-score-${scan ? domainSlug(scan.url) : "result"}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(href), 10_000);
    } catch {
      window.open(url, "_blank", "noopener");
    }
  }

  async function copyShareText(text: string) {
    // Share-tracking KPI (fire-and-forget, silent-fail like the beacon):
    // fetching the prefilled share text on copy intent IS the share event.
    if (scan) {
      fetch(`${API_BASE}/api/v1/scans/${encodeURIComponent(scan.id)}/share`).catch(() => {});
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked (e.g. insecure context) — leave the text selectable.
    }
  }

  const teasers = scan ? resolveTeasers(scan) : [];
  const cardUrl = scan ? `${API_BASE}/api/v1/scans/${scan.id}/card` : "";
  const accent = scan ? bandColor(scan.score) : "#d4f000";
  
  // Share text links to the public site — the no-token scan JSON endpoint is
  // the FREE tier payload only, so it must never appear as a "report" link
  // (the full report is the paid, token'd product).
  const shareText = scan
    ? `My website got an A.S.S. Score of ${scan.score}/100 (low is good). Check yours at ass-score.com`
    : "";

  return (
    <div className="min-h-dvh bg-black text-white">
      <SiteHeader />

      {/* ---------- Hero: 55/45 two columns ---------- */}
      <section className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-5 pb-10 pt-14 sm:px-8 sm:pt-16 lg:grid-cols-[50fr_50fr] lg:gap-6 lg:pb-16 lg:pt-20">
        {/* Left column */}
        <div className="relative z-10">
          {/* Handwritten annotation — kicker above the headline */}
          <div className="relative mb-10 sm:mb-12">
            <p className="font-hand text-xl uppercase leading-tight tracking-wide text-white sm:text-2xl">
              BE BRUTALLY HONEST
              <br />
              ABOUT YOUR WEBSITE…
            </p>
          </div>

          {/* Headline */}
          <h1 className="font-display leading-none text-rough">
            <span className="block text-4xl tracking-wide text-white sm:text-5xl lg:text-6xl">
              IS YOUR WEBSITE
            </span>
            <span className="relative mt-1 block w-fit text-6xl tracking-wide text-ass sm:text-7xl lg:text-8xl">
              ASS?
              <svg
                viewBox="0 0 320 26"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="absolute left-0 top-[calc(100%-2px)] h-8 w-full"
              >
                <path
                  d="M8 18 Q 60 6 112 12 T 216 10 T 312 14"
                  stroke="#D4F000"
                  strokeWidth="7"
                  fill="none"
                  strokeLinecap="round"
                />
                <path
                  d="M16 22 Q 80 10 140 17 T 300 18"
                  stroke="#D9FF3D"
                  strokeWidth="3.5"
                  fill="none"
                  opacity="0.8"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          {/* Body copy */}
          <p className="mt-12 max-w-md text-base leading-relaxed text-white/90 sm:text-lg">
            Get your <span className="font-bold text-white">A.S.S. Score</span>{" "}
            and find out exactly how badly your website sucks.
          </p>

          {/* Scan form — the same input/submit pair as the scan section below
              (shared page state: url, busy, onSubmit — no separate logic).
              Replaces the old CTA button in the hero; the pair still lives in
              the #scan section too until we decide that section's fate. */}
          <form
            onSubmit={onSubmit}
            className="mx-auto mt-8 flex w-full max-w-2xl flex-col gap-3 sm:flex-row"
          >
            <input
              type="text"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setError(null);
              }}
              placeholder="https://your-website.com"
              aria-label="Website URL to scan"
              autoComplete="url"
              disabled={busy}
              className="w-full flex-1 rounded-full border-2 border-white/15 bg-[#0a0a0a] px-5 py-3.5 text-white placeholder:text-white/35 outline-none transition focus:border-ass/80 disabled:opacity-60"
            />
            <button type="submit" disabled={busy} className={`${NEON_PILL} shrink-0 text-sm disabled:opacity-60`}>
              {busy ? "ROASTING…" : scan ? "RESULT READY\u00A0↓" : "GET MY A.S.S. SCORE\u00A0→"}
            </button>
          </form>

          {/* Caption */}
          <p className="mt-4 text-sm text-white/60">
            Takes 30 seconds. No shame. Just facts.
          </p>
          <p className="mt-1.5 text-xs text-white/50">
            Same site, same score — we don&apos;t re-roll.
          </p>

          {/* Scan feedback — shared error/busy state from the same onSubmit flow
              (moved here with the scan entry point; the old scan section no
              longer has the form, so feedback belongs at the hero input). */}
          {error && (
            <div
              role="alert"
              className="mx-auto mt-6 w-full max-w-2xl rounded-2xl border border-red-400/40 bg-red-400/10 px-5 py-4 text-sm text-red-200"
            >
              <p>{error.message}</p>
              {error.kind === "rate_limit" && error.resetAt && (
                <p className="mt-1 text-xs text-red-200/70">
                  Your free scans reset at{" "}
                  {new Date(error.resetAt).toLocaleString(undefined, { timeZone: "UTC" })} UTC.
                </p>
              )}
              <button
                type="button"
                onClick={resetScan}
                className="mt-3 font-display text-xs uppercase tracking-wide text-red-100 underline underline-offset-4 transition hover:text-white"
              >
                Try another site
              </button>
            </div>
          )}

          {busy && (
            <div className="mx-auto mt-6 w-full max-w-2xl rounded-2xl border border-ass/40 bg-ass/10 px-5 py-4 text-sm text-ass-soft">
              <span className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full bg-ass align-middle" />
              Roasting <span className="font-semibold text-white">{url.trim()}</span>… the
              scanner crawls the page and checks 7 categories. Give it up to a minute.
            </div>
          )}
        </div>

        {/* Right column — owner-approved landing artwork (LANDING.png, 1320×1191).
              Opaque pure-black background bleeds straight into the black hero —
              no cutout, no image box. Donkey wears neon sunglasses and holds a
              big white sign. Near-square (1.108:1): width/height are the real
              source dims, `h-auto` keeps the ratio. */}
        <div className="relative mx-auto w-full max-w-[640px]">
            {/* Handwritten annotation + underline — one line on desktop */}
            <div className="absolute -top-3 right-2 z-10 max-w-[200px] text-right sm:-top-4 lg:-top-16 lg:right-6 lg:max-w-none lg:whitespace-nowrap">
              <p className="font-hand text-lg uppercase leading-tight tracking-wide text-white sm:text-xl lg:text-2xl">
                GOOD WEBSITES DON&apos;T SUCK.
              </p>
              <div className="ml-auto mt-1.5 h-[3px] w-16 rounded-full bg-white/80" />
            </div>

            <img
              src="/donkey-landing.png"
              alt="The A.S.S. Score donkey — neon sunglasses, holding up a big white sign, ready to judge your website"
              width={1320}
              height={1191}
              fetchPriority="high"
              className="mx-auto block h-auto w-full max-w-[420px] drop-shadow-[0_18px_45px_rgba(0,0,0,.55)] sm:max-w-[480px] lg:max-w-[600px]"
            />
          </div>
        </section>

      {/* ---------- Result card (editorial graffiti report card) ---------- */}
        {scan && (
          <div
            ref={resultRef}
            className="result-card mx-auto mt-16 w-full max-w-[1280px] text-left"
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

            {/* 2. scan row — host-only URL + rescan */}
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
              <button type="button" onClick={resetScan} className="rc-ghost">
                ↻ Scan another site
              </button>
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
                mascotSrc="/donkey-results-nosign.png"
                showPropCard={false}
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

            {/* 5. CTA band before the breakdown — the $12 lead-in */}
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

            {/* 6. breakdown — 7 directional ass-meter rows */}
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
                  // Gated-backend breakdown entries may carry ONLY a numeric
                  // score (+ optional skip note) — no findings/insights. Rows
                  // render from the score alone; skipped modules (null score)
                  // show the note when the API provides one.
                  const skipped = catRes.score === null || catRes.score === undefined;
                  const c = skipped ? null : catColor(catRes.score);
                  const g = assGlyph(catRes.score);
                  return (
                    <div className="rc-bdrow" key={key}>
                      <span className="rc-ico" style={c ? { backgroundColor: c } : undefined} aria-hidden="true" />
                      <span className="rc-lab">{text}</span>
                      {skipped ? (
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            flexWrap: "wrap",
                            minWidth: 0,
                          }}
                        >
                          <span className="rc-skip">NOT SCANNED</span>
                          {catRes.note ? (
                            <span style={{ fontSize: 10.5, lineHeight: 1.4, color: "rgba(255,255,255,0.45)" }}>
                              {catRes.note}
                            </span>
                          ) : null}
                        </span>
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

            {/* 7. findings — 1–2 three-layer teasers (never invented) */}
            {teasers.length > 0 && (
              <div className="rc-findings">
                <div className="rc-fh text-rough">
                  What&apos;s actually wrong <span className="rc-slash">//</span>
                </div>
                <div className="rc-fsub">Free sample. The rest is behind the lock.</div>
                {teasers.map(({ key, label, insight }, i) => (
                  <div key={key}>
                    {i > 0 && (
                      <div className="rc-fsep">
                        <span>Free sample №{i} · That&apos;s the free one. The rest is locked.</span>
                      </div>
                    )}
                    <div className="rc-fitem">
                      <span className="rc-fchip">{label}</span>
                      <div className="rc-frow">
                        <span className="rc-ftag rc-ftag-roast">THE ROAST</span>
                        <p className="rc-roastline">{insight.roast}</p>
                      </div>
                      {insight.why && (
                        <div className="rc-frow">
                          <span className="rc-ftag rc-ftag-why">WHY IT MATTERS</span>
                          <p className="rc-whyline">{insight.why}</p>
                        </div>
                      )}
                      {insight.fix && (
                        <div className="rc-frow">
                          <span className="rc-ftag rc-ftag-fix">HOW TO FIX IT</span>
                          <p className="rc-fixline">{insight.fix}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 8. locked strip — the free/paid line */}
            {(() => {
              const total = Object.values(scan.breakdown).reduce(
                (n, catRes) => n + (Array.isArray(catRes.insights) ? catRes.insights.length : 0),
                0,
              );
              const locked = total - teasers.length;
              return (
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
                        {locked > 0
                          ? `${locked} more roasts behind this lock`
                          : "The rest of the roast is behind this lock"}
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
              );
            })()}

            {/* 9. share — preview + copy + download. The full report is a PAID
              product delivered by token'd link after checkout; the free page
              never links to it directly (no-token scan JSON is free-tier
              only), so there is intentionally NO "open report" button here. */}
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
                <img
                  src={cardUrl}
                  alt={`A.S.S. Score share card for ${hostOnly(scan.url)}`}
                />
                <div className="rc-cap">Screenshot this. Humiliate your friends.</div>
              </div>
              <div className="rc-sharetxt">
                <h3 className="text-rough">Share the shame</h3>
                <div className="rc-snote">The share card is free. The shame is unlimited.</div>
                <div className="rc-box">{shareText}</div>
                <div className="rc-btns">
                  <button type="button" onClick={() => copyShareText(shareText)} className="rc-ghost">
                    {copied ? "✓ Copied!" : "Copy share text"}
                  </button>
                  <button type="button" onClick={() => downloadCard(cardUrl)} className="rc-ghost">
                    Download share card
                  </button>
                </div>
              </div>
            </div>

            {/* 10. disclaimer — mandated, verbatim, never visually optional */}
            <p className="rc-disc">
              This tool identifies writing and design patterns commonly associated with generic or
              templated content. It does not detect AI authorship and is not proof that any content
              was AI-generated.
            </p>

          </div>
        )}


    <SiteFooter />
    </div>
  );
}