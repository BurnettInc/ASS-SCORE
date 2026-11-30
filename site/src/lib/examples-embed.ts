/**
 * /examples — GOOD + BAD example embed machinery (SERVER-ONLY).
 *
 * Built 2026-10-08 from the architecture documented in
 * /home/team/shared/examples-page/README.md (the earlier embed of the real
 * token'd paid report that shipped 2026-09-23 and was later replaced by static
 * fixture samples); extended 2026-10-09 with the BAD example (the owner's own
 * ledger-story.com — owner said "Ledger-Story.com is good to go" 2026-10-09).
 * This module is the server side of the embed:
 *
 *   - ONE createServerFn loader fetches the REAL paid-report HTML of TWO
 *     fresh production scans at /api/v1/report/:scanId?token=... (10s timeout,
 *     10-minute in-memory cache PER report, honest PER-report fallback on
 *     failure — a BAD-side outage never blanks the GOOD side and vice versa);
 *   - the report's CSS is mechanically scoped to #examples-report with the
 *     approved fidelity rules: bare element selectors rewritten as
 *     :where(#examples-report) <el> (zero added specificity — identical
 *     cascade to the standalone token'd page), `:root`/`html`/`body`
 *     mapped to #examples-report (the wrapper IS the report's root box:
 *     custom properties, background, ink, max-width and padding all live
 *     there and never leak onto the host page), @media blocks recursed;
 *   - LIST_DRIFT_FIX appended AFTER the transformed CSS:
 *     :where(#examples-report) ol, :where(#examples-report) ul
 *       { list-style: revert; }   (restores marker rendering that the host
 *     page's Tailwind Preflight resets — zero-specificity, report class
 *     rules still win where they exist);
 *   - the report's own <script> is stripped (the embedded chunk is a static
 *     render of the dashboard; the Phase 2C drill-down behavior is ported to
 *     the client by src/lib/report-drilldown.ts — see that module for the
 *     "buttons are not clickable" fix);
 *   - /assets/... URLs are absolutized against the backend so the donkey
 *     image loads from the report origin.
 *
 * The tokens + scan ids live ONLY inside this server function's handler — the
 * createServerFn compiler keeps the implementation out of the client bundle,
 * so the minted report tokens never reach the browser.
 *
 * REFRESH (BOTH scans): the report access windows end ~2026-11-08 (30-day TTL
 * from the 2026-10-08/09 scans). When the embeds start failing with 410, mint
 * fresh scans + tokens (public scan via POST /api/v1/scan; token per
 * src/paywall.js: v1.<hex(HMAC-SHA256(REPORT_TOKEN_SECRET,'report:'+scanId))>)
 * and update the four constants below — full procedure + provenance in
 * /home/team/shared/examples-page/examples-revert-2026-10-08.md
 * (§ "ledger-story.com BAD example — 2026-10-09"). Do NOT put a token in any
 * client-side file.
 */
import { createServerFn } from "@tanstack/react-start";

const API_BASE = "https://ass-score-production.up.railway.app";

/* GOOD: fresh scan of https://www.getcollectionscopilot.com/ created
   2026-10-08 (owner-owned domain; the owner-ratified anchor for this site is
   5/CLEAN under the current engine). */
const GOOD_SCAN_ID = "3a0c2600-6aec-4151-b1cd-21e701a91173";
const GOOD_REPORT_TOKEN =
  "v1.7d2dfa26331228ae8f97f4a1b4dabf965210e5bcdf1410d5c2dc2f6c631d76d7";
const GOOD_REPORT_URL = `${API_BASE}/api/v1/report/${GOOD_SCAN_ID}?token=${GOOD_REPORT_TOKEN}`;

/* BAD: fresh scan of https://www.ledger-story.com/ — the owner's own
   bad-example site, moved live to the custom domain 2026-10-09 (owner:
   "Ledger-Story.com is good to go"). Score 70 / EXTREMELY ASSY, crawl
   fetched 5 / discovered 5. Only the www host resolves — the bare apex
   does not yet — so the scanned URL is correct and honest as-is. */
const BAD_SCAN_ID = "4ac4ac5e-027d-4824-9eed-40209d42a1ae";
const BAD_REPORT_TOKEN =
  "v1.ac351736b72c198190d2b694eef18fbcbaeb3fcb63cd0c1e7888deda5b058ede";
const BAD_REPORT_URL = `${API_BASE}/api/v1/report/${BAD_SCAN_ID}?token=${BAD_REPORT_TOKEN}`;

const FETCH_TIMEOUT_MS = 10_000;
const CACHE_TTL_MS = 10 * 60 * 1_000;
const CACHE_FAIL_TTL_MS = 30_000;

export type ExampleReport =
  | { ok: true; css: string; body: string; fetchedAtIso: string }
  | { ok: false; message: string };

export type ExampleReports = { good: ExampleReport; bad: ExampleReport };

/* Per-report cache — one failure cannot poison the other side's cache. */
const cache = new Map<"good" | "bad", { at: number; payload: ExampleReport }>();

/* ------------------------------------------------------------------ */
/* Tiny CSS scanner: comment/string aware, brace-aware.               */
/* ------------------------------------------------------------------ */

function consumeString(css: string, i: number): { text: string; next: number } {
  const quote = css[i];
  let j = i + 1;
  while (j < css.length) {
    if (css[j] === "\\") {
      j += 2;
      continue;
    }
    if (css[j] === quote) return { text: css.slice(i, j + 1), next: j + 1 };
    j++;
  }
  return { text: css.slice(i), next: css.length };
}

function findRuleOpen(css: string, from: number): number {
  let i = from;
  while (i < css.length) {
    const ch = css[i];
    if (ch === "/" && css[i + 1] === "*") {
      const end = css.indexOf("*/", i + 2);
      i = end === -1 ? css.length : end + 2;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const s = consumeString(css, i);
      i = s.next;
      continue;
    }
    if (ch === "{") return i;
    i++;
  }
  return -1;
}

function matchBrace(css: string, openIdx: number): number {
  let depth = 0;
  let i = openIdx;
  while (i < css.length) {
    const ch = css[i];
    if (ch === "/" && css[i + 1] === "*") {
      const end = css.indexOf("*/", i + 2);
      i = end === -1 ? css.length : end + 2;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const s = consumeString(css, i);
      i = s.next;
      continue;
    }
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) return i;
    }
    i++;
  }
  return css.length - 1;
}

/* --- selector scoping ------------------------------------------------ */

function startsWithTypeSelector(sel: string): boolean {
  return /^(\*|[a-zA-Z][a-zA-Z0-9-]*)/.test(sel);
}

function scopeSelector(sel: string, wrapper: string): string {
  const s = sel.trim();
  if (!s) return s;
  // The wrapper IS the report's root box in the embed: `:root` (custom
  // properties), `html` and `body` all map here so the theme vars, background,
  // ink, fonts, max-width and padding behave exactly like the standalone page
  // while staying scoped — nothing leaks onto the host page.
  if (/^:root\b/.test(s)) return `#${wrapper}`;
  const m = /^(html|body)\b/.exec(s);
  if (m) return `#${wrapper}${s.slice(m[0].length)}`;
  // Bare element / universal selectors keep ZERO added specificity
  // (:where(#wrapper) adds nothing) — identical cascade to the standalone
  // page, exactly the approved LIST_DRIFT_FIX design.
  if (startsWithTypeSelector(s)) return `:where(#${wrapper}) ${s}`;
  return `#${wrapper} ${s}`;
}

function scopeSelectors(selText: string, wrapper: string): string {
  const parts: string[] = [];
  let depth = 0;
  let cur = "";
  for (const ch of selText) {
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    if (ch === "," && depth === 0) {
      parts.push(cur);
      cur = "";
      continue;
    }
    cur += ch;
  }
  parts.push(cur);
  return parts.map((p) => scopeSelector(p, wrapper)).join(",");
}

/* --- main CSS transform ---------------------------------------------- */

const LIST_DRIFT_FIX = `
/* LIST_DRIFT_FIX (approved fidelity fix, 2026-09-23): restore marker/list
   rendering the standalone page gets from the browser UA defaults that the
   host page's Tailwind Preflight resets. The :where() keeps zero specificity
   so the report's own class rules still win wherever they exist. */
:where(#examples-report) ol, :where(#examples-report) ul { list-style: revert; }
`;

function absolutizeUrls(css: string, base: string): string {
  return css.replace(/url\(\s*['"]?(\/[^)'"]+)['"]?\s*\)/g, (_m, p: string) => `url(${base}${p})`);
}

function scopeCss(css: string, wrapper: string, base: string): string {
  let out = "";
  let i = 0;
  const n = css.length;
  const handleAtRuleAt = (atPos: number) => {
    const m = /^@[a-zA-Z-]+/.exec(css.slice(atPos));
    const atName = m ? m[0] : "";
    if (["@media", "@supports", "@container", "@layer"].includes(atName)) {
      const open = findRuleOpen(css, atPos);
      const end = matchBrace(css, open);
      const prelude = css.slice(atPos, open);
      const inner = css.slice(open + 1, end);
      out += prelude + "{" + scopeCss(inner, wrapper, base) + "}";
      i = end + 1;
      return;
    }
    if (["@keyframes", "@-webkit-keyframes", "@-moz-keyframes"].includes(atName)) {
      const open = findRuleOpen(css, atPos);
      const end = matchBrace(css, open);
      out += css.slice(atPos, open) + "{" + absolutizeUrls(css.slice(open + 1, end), base) + "}";
      i = end + 1;
      return;
    }
    const semi = css.indexOf(";", atPos);
    const open = findRuleOpen(css, atPos);
    if (open !== -1 && (semi === -1 || open < semi)) {
      const end = matchBrace(css, open);
      out += absolutizeUrls(css.slice(atPos, end + 1), base);
      i = end + 1;
    } else {
      out += absolutizeUrls(css.slice(atPos, semi === -1 ? n : semi + 1), base);
      i = semi === -1 ? n : semi + 1;
    }
  };
  while (i < n) {
    const ch = css[i];
    if (ch === "/" && css[i + 1] === "*") {
      const end = css.indexOf("*/", i + 2);
      out += css.slice(i, end + 2);
      i = end + 2;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const s = consumeString(css, i);
      out += s.text;
      i = s.next;
      continue;
    }
    if (ch === "@") {
      handleAtRuleAt(i);
      continue;
    }
    // normal rule — leading comments can contain commas and free text: emit
    // them verbatim and scope only the real selector; if the real selector is
    // an at-rule (comment directly before @media), re-dispatch from the '@'.
    const open = findRuleOpen(css, i);
    if (open === -1) {
      out += absolutizeUrls(css.slice(i), base);
      break;
    }
    const selRaw = css.slice(i, open);
    const lead = /^(\s*\/\*[\s\S]*?\*\/\s*)*/.exec(selRaw);
    const leadLen = lead ? lead[0].length : 0;
    out += selRaw.slice(0, leadLen);
    const rest = selRaw.slice(leadLen);
    if (/^\s*@/.test(rest)) {
      const atOff = i + leadLen + rest.indexOf("@");
      handleAtRuleAt(atOff);
      continue;
    }
    const end = matchBrace(css, open);
    const decls = css.slice(open + 1, end);
    out += scopeSelectors(rest, wrapper) + "{" + absolutizeUrls(decls, base) + "}";
    i = end + 1;
  }
  return out;
}

/** Turn the standalone full-report HTML into the embeddable chunk:
 *  scoped CSS + body inner HTML (scripts stripped, assets absolutized). */
function transformReport(html: string, base: string, wrapper: string): { css: string; bodyHtml: string } {
  const style = /<style[^>]*>([\s\S]*?)<\/style>/i.exec(html);
  const body = /<body[^>]*>([\s\S]*?)<\/body>/i.exec(html);
  if (!style || !body) throw new Error("report HTML missing <style> or <body>");
  const css = scopeCss(style[1], wrapper, base) + "\n" + LIST_DRIFT_FIX;
  const bodyHtml = body[1]
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/(src|href)="\/(assets\/[^"]*)"/gi, (_m, attr: string, p: string) => `${attr}="${base}/${p}"`)
    .replace(/url\(\s*['"]?\/assets\//g, `url(${base}/assets/`);
  return { css, bodyHtml };
}

/* ------------------------------------------------------------------ */
/* The server-side loader — one entry point, both reports.             */
/* ------------------------------------------------------------------ */

async function loadReport(key: "good" | "bad", url: string): Promise<ExampleReport> {
  const now = Date.now();
  const hit = cache.get(key);
  if (hit && now - hit.at < (hit.payload.ok ? CACHE_TTL_MS : CACHE_FAIL_TTL_MS)) {
    return hit.payload;
  }
  try {
    const res = await fetch(url, {
      headers: { accept: "text/html" },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      cache: "no-store",
    });
    if (!res.ok) {
      const payload: ExampleReport = {
        ok: false,
        message: `The report backend answered with an error status (${res.status}).`,
      };
      cache.set(key, { at: now, payload });
      return payload;
    }
    const html = await res.text();
    const { css, bodyHtml } = transformReport(html, API_BASE, "examples-report");
    const payload: ExampleReport = { ok: true, css, body: bodyHtml, fetchedAtIso: new Date().toISOString() };
    cache.set(key, { at: now, payload });
    return payload;
  } catch (err) {
    const payload: ExampleReport = {
      ok: false,
      message: "The report backend did not answer in time — please try again in a few minutes.",
    };
    cache.set(key, { at: now, payload });
    return payload;
  }
}

export const loadExampleReports = createServerFn().handler(
  async (): Promise<ExampleReports> => {
    // Independent per-report fetch + cache: a failure on one side can never
    // blank the other, and loadReport never rejects, so Promise.all is safe.
    const [good, bad] = await Promise.all([
      loadReport("good", GOOD_REPORT_URL),
      loadReport("bad", BAD_REPORT_URL),
    ]);
    return { good, bad };
  },
);