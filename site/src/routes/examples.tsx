import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SiteFooter } from "../components/site-footer";
import { SiteHeader } from "../components/site-header";
import { loadExampleReports, type ExampleReport } from "~/lib/examples-embed";
import { useReportDrilldown } from "~/lib/report-drilldown";

/* ------------------------------------------------------------------ */
/* /examples — GOOD vs BAD framing (owner direction 2026-10-07: "a Bad   */
/* example and a good example that shows the actual dashboard feature"). */
/*                                                                       */
/* GOOD example (default view): the REAL paid report of an owner-owned   */
/* website (getcollectionscopilot.com), scanned live through the same    */
/* production pipeline a visitor would use.                              */
/*                                                                       */
/* BAD example (2026-10-09): the REAL paid report of the owner's own     */
/* bad-example website ledger-story.com ("Ledger-Story.com is good to    */
/* go" — owner 2026-10-09), scanned live: score 70 / EXTREMELY ASSY.     */
/* NOT a placeholder, not fabricated — every roast and receipt stays     */
/* verbatim (the whole point of the bad example is honesty).             */
/*                                                                       */
/* Both reports are embedded server-side from the token'd report HTML    */
/* (10s timeout, per-report 10-min cache, honest per-report fallback —   */
/* one side failing never blanks the other). The report CSS is           */
/* mechanically scoped to #examples-report (zero-specificity :where()    */
/* transforms + LIST_DRIFT_FIX) so it renders pixel-faithful to the      */
/* standalone token'd page; ONLY ONE report is mounted at a time (the    */
/* toggle renders one section — the #examples-report wrapper is shared   */
/* by whichever is active). The report <script> stays stripped; the      */
/* Phase 2C drill-down ("details →" category views, Back to Dashboard,   */
/* "See the full finding" deep links) is ported to the client by         */
/* useReportDrilldown() (src/lib/report-drilldown.ts) — the 2026-10-09   */
/* "buttons are not clickable" fix.                                      */
/* ------------------------------------------------------------------ */

const GOOD_URL = "https://www.getcollectionscopilot.com/";
const GOOD_SCAN = { score: 5, verdict: "CLEAN", fetched: 5, discovered: 9 };
const GOOD_COLOR = "#4ade80";

const BAD_URL = "https://www.ledger-story.com/";
/* BAD band: 70-79 = EXTREMELY ASSY (#ef4444 per src/verdict.js — the
   single source of truth for band colors; #dc2626 would be the 80-89
   CATASTROPHICALLY ASSY band). */
const BAD_SCAN = { score: 70, verdict: "EXTREMELY ASSY", fetched: 5, discovered: 5 };
const BAD_COLOR = "#ef4444";

export const Route = createFileRoute("/examples")({
  loader: async () => loadExampleReports(),
  component: ExamplesPage,
});

type View = "good" | "bad";

function ExamplesPage() {
  const report = Route.useLoaderData();
  const [view, setView] = useState<View>("good"); // GOOD default — the living proof comes first
  useReportDrilldown(view); // Phase 2C drill-down inside the embedded report (wrapper-scoped)

  return (
    <div className="min-h-dvh bg-black text-white antialiased">
      <SiteHeader />

      <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-widest text-ass">Examples</p>
          <h1 className="mt-2 font-display uppercase leading-none text-rough">
            <span className="block text-5xl tracking-wide text-white sm:text-6xl lg:text-7xl">
              The good, the bad, and the A.S.S.
            </span>
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/60">
            Every report on this page is a real scan through the real pipeline — no mockups,
            no hand-painted numbers. The good example is the actual dashboard a buyer gets,
            embedded live for an owner-owned site that scored{" "}
            <span className="text-white">
              {GOOD_SCAN.score}/100 · {GOOD_SCAN.verdict}
            </span>
            . The bad example is a real site that scored{" "}
            <span className="text-white">
              {BAD_SCAN.score}/100 · {BAD_SCAN.verdict}
            </span>{" "}
            — same pipeline, same receipts. Click through both: every number on this page has
            a receipt behind it.
          </p>
        </div>

        {/* View toggle — two slots, GOOD active by default, both REAL scans. */}
        <div
          className="mt-10 flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Examples"
        >
          <button
            type="button"
            role="tab"
            aria-selected={view === "good"}
            onClick={() => setView("good")}
            className={`rounded-full px-5 py-2 text-sm font-bold uppercase tracking-wide transition ${
              view === "good"
                ? "bg-ass text-black"
                : "border border-white/15 text-white/60 hover:border-white/30 hover:text-white"
            }`}
          >
            Good example
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === "bad"}
            onClick={() => setView("bad")}
            className={`rounded-full px-5 py-2 text-sm font-bold uppercase tracking-wide transition ${
              view === "bad"
                ? "bg-ass text-black"
                : "border border-white/15 text-white/60 hover:border-white/30 hover:text-white"
            }`}
          >
            Bad example
          </button>
        </div>

        {view === "good" ? (
          <section className="mt-6" aria-labelledby="good-example-heading">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-green-400/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-green-300">
                      Good example · real scan
                    </span>
                    <span className="text-[10px] uppercase tracking-wider text-white/40">
                      live website — not a mockup
                    </span>
                  </div>
                  <h2
                    id="good-example-heading"
                    className="mt-2 font-display text-2xl uppercase tracking-wide text-white sm:text-3xl"
                  >
                    getcollectionscopilot.com
                  </h2>
                  <p className="mt-1 break-all font-mono text-sm text-white/50">{GOOD_URL}</p>
                </div>
                <div className="flex shrink-0 flex-col items-center">
                  <span className="font-display text-5xl leading-none" style={{ color: GOOD_COLOR }}>
                    {GOOD_SCAN.score}
                  </span>
                  <span className="mt-1 rounded-full bg-[#4ade80] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-black">
                    {GOOD_SCAN.verdict}
                  </span>
                </div>
              </div>

              <p className="mt-4 max-w-3xl text-sm leading-relaxed text-white/70">
                This is the real dashboard a paying buyer gets: full score, seven category
                breakdowns, receipts behind every roast, prioritized fixes, the works. It's
                embedded live from the report backend — same HTML, same layout as the standalone
                report page.
              </p>
              <p className="mt-2 text-xs text-white/40">
                This scan evaluated {GOOD_SCAN.fetched} of {GOOD_SCAN.discovered} pages found on the
                site (up to 5 pages are reviewed per scan by design). Scanned October 8, 2026.
              </p>
            </div>

            <div className="mt-6">
              <EmbeddedReport report={report.good} />
            </div>

            <p className="mt-4 max-w-3xl text-xs leading-relaxed text-white/40">
              Lower is better: 0 means clean, 100 means maximum ass. A score of {GOOD_SCAN.score}{" "}
              ({GOOD_SCAN.verdict}) means this site has no negative findings — the rare honest
              receipt you'd hope for on your own site.
            </p>
          </section>
        ) : (
          <section className="mt-6" aria-labelledby="bad-example-heading">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#ef4444]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#ef4444]">
                      Bad example · real scan
                    </span>
                    <span className="text-[10px] uppercase tracking-wider text-white/40">
                      live website — not a mockup
                    </span>
                  </div>
                  <h2
                    id="bad-example-heading"
                    className="mt-2 font-display text-2xl uppercase tracking-wide text-white sm:text-3xl"
                  >
                    ledger-story.com
                  </h2>
                  <p className="mt-1 break-all font-mono text-sm text-white/50">{BAD_URL}</p>
                </div>
                <div className="flex shrink-0 flex-col items-center">
                  <span className="font-display text-5xl leading-none" style={{ color: BAD_COLOR }}>
                    {BAD_SCAN.score}
                  </span>
                  <span className="mt-1 rounded-full bg-[#ef4444] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-black">
                    {BAD_SCAN.verdict}
                  </span>
                </div>
              </div>

              <p className="mt-4 max-w-3xl text-sm leading-relaxed text-white/70">
                This is a REAL scan of a REAL site through the real pipeline — no mockups, no
                softened findings. Every roast below points at something the scanner actually
                found on the live pages, and every receipt is what it captured. This is exactly
                the dashboard a buyer gets for a site that genuinely needs it.
              </p>
              <p className="mt-2 text-xs text-white/40">
                This scan evaluated {BAD_SCAN.fetched} of {BAD_SCAN.discovered} pages found on the
                site (up to 5 pages are reviewed per scan by design). Scanned October 9, 2026.
              </p>
            </div>

            <div className="mt-6">
              <EmbeddedReport report={report.bad} />
            </div>

            <p className="mt-4 max-w-3xl text-xs leading-relaxed text-white/40">
              Lower is better: 0 means clean, 100 means maximum ass. A score of {BAD_SCAN.score}{" "}
              ({BAD_SCAN.verdict}) means this site is stacked with verifiable problems — every
              one of them shown in the receipts, unedited.
            </p>
          </section>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}

/* Shared embed renderer: the scoped report CSS + body HTML inside the
   #examples-report wrapper (the wrapper IS the report's root box; the
   drill-down hook + the CSS scoping key off it — only ONE report is mounted
   at a time via the toggle). The report's own <script> is already stripped
   server-side. Honest fallback when a report fails to load. */
function EmbeddedReport({ report }: { report: ExampleReport }) {
  if (!report.ok) {
    return (
      <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-10 text-center">
        <p className="font-display text-xl uppercase tracking-wide text-white">
          Couldn't load the live example right now
        </p>
        <p className="mx-auto mt-2 max-w-md text-sm text-white/50">{report.message}</p>
        <p className="mt-1 text-xs text-white/40">
          The embed fetches the real report server-side on every visit — this is a genuine
          outage message, not a placeholder.
        </p>
      </div>
    );
  }
  return (
    <div id="examples-report">
      {/* Scoped report CSS + body HTML (see src/lib/examples-embed.ts).
          The report's own <script> is stripped — a static render of the
          dashboard; the Phase 2C drill-down behavior is provided client-side
          by useReportDrilldown() (src/lib/report-drilldown.ts). */}
      <style dangerouslySetInnerHTML={{ __html: report.css }} />
      <div dangerouslySetInnerHTML={{ __html: report.body }} />
    </div>
  );
}