import { createFileRoute } from "@tanstack/react-router";
import { SiteFooter } from "../components/site-footer";
import { SiteHeader } from "../components/site-header";
import { CATEGORY_LABELS } from "~/lib/category-labels";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [{ title: "A.S.S. Score — How It Works" }],
  }),
  component: HowItWorksPage,
});

/** Landing-page neon pill (verbatim from index.tsx — design-system contract). */
const NEON_PILL =
  "inline-flex items-center justify-center rounded-full bg-ass px-7 py-3 font-display uppercase tracking-wide text-black transition hover:bg-ass-soft active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70";

/** The seven audit categories — shared with the report system (labels as the
 *  paid dashboard shows them). */
/** The seven audit categories — display names come from the SINGLE shared
 *  taxonomy module (src/lib/category-labels.ts), same labels as the report
 *  breakdown and the free preview pills. */
const CATEGORIES: { key: string; desc: string }[] = [
  { key: "filler", desc: "Generic, boilerplate, or buzzword-heavy language that makes your site sound interchangeable with anyone else's." },
  { key: "boilerplate", desc: "Whether your site communicates clearly what you do and why it matters, or leaves visitors guessing." },
  { key: "infoDensity", desc: "Whether the site contains concrete, distinctive information instead of vague claims." },
  { key: "repetitive", desc: "Whether the page's layout feels genuinely built for this business, or assembled from a repeating template shape." },
  { key: "crossPage", desc: "Whether the same phrases or value props are copy-pasted across multiple pages instead of written fresh." },
  { key: "fingerprints", desc: "Whether the visual design has a distinct point of view, or follows default/generated-looking patterns." },
  { key: "assets", desc: "Whether images feel specific to the business, or read as generic stock and placeholder photography." },
];

/** The five-step what-you-get flow (paid report loop). */
const FLOW_STEPS = [
  { n: "01", label: "Paste your URL" },
  { n: "02", label: "Get your free score + initial findings" },
  { n: "03", label: "Unlock the full report for $12" },
  { n: "04", label: "Fix the problems" },
  { n: "05", label: "Rescan to track your score (3 free scans/day)" },
];

/** Scale stop colors — same severity ramp as the report system (green low →
 *  dark red high; higher = worse). Owner 10-point band scale (2026-10-05):
 *  50 is the hinge. */
const SCALE_STOPS = [
  { at: "0", label: "CLEAN", note: "Best", color: "#4ade80" },
  { at: "50", label: "VERY ASSY", note: "The hinge", color: "#f97316" },
  { at: "100", label: "BEYOND ASS", note: "Max ass", color: "#b91c1c" },
];

function HowItWorksPage() {

  return (
    <div className="min-h-dvh bg-black text-white">
      <SiteHeader />

      {/* ---------- 1 · Hero ---------- */}
      <section className="relative mx-auto max-w-7xl px-5 pb-10 pt-14 sm:px-8 sm:pt-16 lg:pt-20">
        <div className="relative z-10 mx-auto max-w-3xl text-center">
          {/* Handwritten annotation */}
          <p className="font-hand text-xl uppercase leading-tight tracking-wide text-ass sm:text-2xl">
            We don&apos;t guess.
          </p>

          {/* Headline */}
          <h1 className="mt-4 font-display leading-none text-rough">
            <span className="block text-5xl tracking-wide text-white sm:text-6xl lg:text-7xl">
              HOW A.S.S. SCORE WORKS
            </span>
          </h1>

          {/* Body copy */}
          <p className="mx-auto mt-8 max-w-2xl text-base leading-relaxed text-white/90 sm:text-lg">
            We scan your website, find the stuff making it feel generic,
            confusing, repetitive, or painfully templated — then show you
            exactly what triggered the roast.
          </p>

          {/* CTA */}
          <a href="/" className={`${NEON_PILL} mt-10 text-sm`}>
            GET MY A.S.S. SCORE&nbsp;→
          </a>
        </div>
      </section>

      {/* ---------- 2 · We don't guess ---------- */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <h2 className="text-center font-display text-3xl uppercase tracking-wide text-white text-rough sm:text-4xl">
          WE DON&apos;T GUESS.
        </h2>
        <p className="mt-3 text-center font-display text-lg tracking-wide text-ass sm:text-xl">
          WE MEASURE.
        </p>
        <p className="mx-auto mt-6 max-w-2xl text-center text-sm leading-relaxed text-white/70 sm:text-base">
          No AI model is judging your website. The scan is deterministic and
          rule-based, so the same site produces the same result from the same
          content.
        </p>

        {/* Mechanism flow — plain wrapping row of step words (no boxes) */}
        <div className="mx-auto mt-8 flex max-w-2xl flex-wrap items-center justify-center gap-x-3 gap-y-2">
          <span className="font-display uppercase tracking-wide text-white/80">
            WEBSITE
          </span>
          <span className="text-white/40">→</span>
          <span className="font-display uppercase tracking-wide text-white/80">
            RULES
          </span>
          <span className="text-white/40">→</span>
          <span className="font-display uppercase tracking-wide text-white/80">
            MEASUREMENTS
          </span>
          <span className="text-white/40">→</span>
          <span className="font-display uppercase tracking-wide text-white/80">
            SCORE
          </span>
        </div>
      </section>

      {/* ---------- 3 · How the score works (scale) ---------- */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <h2 className="text-center font-display text-3xl uppercase tracking-wide text-white text-rough sm:text-4xl">
          How the score works
        </h2>

        {/* Block: what the acronym means — sits above the scale graphic */}
        <div className="mx-auto mt-12 max-w-2xl text-center">
          <h3 className="font-display text-2xl uppercase tracking-wide text-white text-rough sm:text-3xl">
            What the hell is A.S.S.?
          </h3>
          <p className="mt-4 text-sm leading-relaxed text-white/70 sm:text-base">
            A.S.S. = AI Slop Scan. A 0–100 measurement of how many problematic
            patterns A.S.S. Score finds on your website.
          </p>
          <p className="mt-3 font-display text-lg uppercase tracking-wide text-ass sm:text-xl">
            0 = CLEAN. 100 = MAXIMUM SLOP.
          </p>
        </div>

        <div className="mx-auto mt-12 max-w-4xl">
          {/* Track */}
          <div className="relative">
            <div className="absolute left-0 right-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-white/10" />
            <div className="relative flex items-center justify-between">
              {SCALE_STOPS.map((s) => (
                <div key={s.at} className="flex flex-col items-center gap-3 text-center">
                  <span
                    className="relative z-10 h-4 w-4 rounded-full ring-4 ring-black"
                    style={{ background: s.color }}
                  />
                  <div>
                    <div className="font-display text-xl tracking-wide" style={{ color: s.color }}>
                      {s.at}
                    </div>
                    <div className="mt-1 text-xs font-bold uppercase tracking-wide text-white/80">
                      {s.label}
                    </div>
                    <div className="mt-0.5 text-xs text-white/50">{s.note}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="mx-auto mt-10 max-w-2xl text-center text-sm leading-relaxed text-white/60">
            Lower is better. Your score measures how many problematic patterns
            A.S.S. Score finds — not how &ldquo;good&rdquo; your website looks
            to an AI.
          </p>
        </div>
      </section>

      {/* ---------- 4 · What gets checked ---------- */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <h2 className="text-center font-display text-3xl uppercase tracking-wide text-white text-rough sm:text-4xl">
          We check for things like:
        </h2>

        <div className="mx-auto mt-12 max-w-3xl">
          <ul className="divide-y divide-white/10">
            {CATEGORIES.map((c) => (
              <li
                key={c.key}
                className="flex flex-col gap-1 py-4 sm:grid sm:grid-cols-[minmax(0,10rem)_1fr] sm:items-baseline sm:gap-6"
              >
                <span className="font-display text-lg uppercase tracking-wide text-ass">
                  {CATEGORY_LABELS[c.key]}
                </span>
                <span className="text-sm text-white/60">{c.desc}</span>
              </li>
            ))}
          </ul>

          <p className="mt-8 text-center text-sm leading-relaxed text-white/60">
            These categories evolve as the audit gets smarter. The score isn&apos;t
            based on a single &ldquo;AI detector.&rdquo;
          </p>
        </div>
      </section>

      {/* ---------- 5 · Get the receipts ---------- */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <h2 className="text-center font-display text-3xl uppercase tracking-wide text-white text-rough sm:text-4xl">
          GET THE RECEIPTS
        </h2>
        <p className="mt-3 text-center text-sm leading-relaxed text-white/60">
          You don&apos;t just get a number. You get the evidence behind it.
        </p>

        <div className="mx-auto mt-12 max-w-3xl">
          {/* Real report finding card — the same markup + scoped CSS as the
              paid-report finding cards (see .hiw-finding-card in app.css,
              mechanically extracted from the report stylesheet; the card is
              self-contained, no runtime fetch). Four parts in report order:
              The Roast → Why it matters → How to fix it → Show the receipts.
              No .fc-head — the owner enumerated only the four body parts. */}
          <div className="finding-card hiw-finding-card">
            <div className="fc-body">
              <div className="fc-roast">
                <span className="fc-label fc-label-roast">The Roast</span>
                <p className="ins-roast">
                  &ldquo;Cutting-edge&rdquo; appears 3 times.
                </p>
              </div>
              <div className="fc-why">
                <span className="ins-why">Why it matters:</span> Generic
                language makes differentiation harder.
              </div>
              <div className="fc-fix">
                <span className="ins-fix">How to fix it:</span> Cut the
                buzzword. Say what&apos;s actually different about you instead.
              </div>
              <details className="fc-receipts">
                <summary>
                  <span className="rec-label">Show the receipts:</span>
                  <span className="rec-count">1 line of evidence</span>
                </summary>
                <ul>
                  <li>
                    <strong>&ldquo;cutting-edge&rdquo; × 3</strong>
                  </li>
                </ul>
              </details>
            </div>
          </div>
          <p className="mt-3 text-center text-[10px] uppercase tracking-wide text-white/60">
            Illustrative example
          </p>
        </div>
      </section>

      {/* ---------- 6 · What A.S.S. Score doesn't do ---------- */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="mx-auto max-w-3xl rounded-2xl border border-white/10 bg-[#0a0a0a] px-8 py-10 text-center sm:px-12">
          <h2 className="font-display text-2xl uppercase tracking-wide text-white text-rough sm:text-3xl">
            What A.S.S. Score doesn&apos;t do
          </h2>
          <p className="mt-6 text-base leading-relaxed text-white/80">
            It doesn&apos;t detect whether a human or AI wrote your website.
          </p>
          <p className="mx-auto mt-4 max-w-xl text-xs leading-relaxed text-white/45">
            This tool identifies writing and design patterns commonly
            associated with generic or templated content. It does not detect AI
            authorship and is not proof that any content was AI-generated.
          </p>
        </div>
      </section>

      {/* ---------- 7 · What you get (5-step flow) ---------- */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <h2 className="text-center font-display text-3xl uppercase tracking-wide text-white text-rough sm:text-4xl">
          So what do I actually get?
        </h2>
        <div className="mx-auto mt-12 grid max-w-5xl grid-cols-1 gap-8 md:grid-cols-3">
          {FLOW_STEPS.map((s) => (
            <div
              key={s.n}
              className="rounded-2xl border border-white/10 bg-[#0a0a0a] p-7"
            >
              <div className="font-display text-4xl tracking-wide text-ass">
                {s.n}
              </div>
              <h3 className="mt-4 font-display text-xl uppercase tracking-wide text-white">
                {s.label}
              </h3>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- 8 · Closing CTA ---------- */}
      <section className="mx-auto max-w-7xl px-5 py-16 text-center sm:px-8">
        <h2 className="font-display text-3xl uppercase tracking-wide text-white text-rough sm:text-5xl">
          NO VIBES. NO MAGIC.
          <br />
          JUST RECEIPTS.
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-white/70">
          Get a score. See what&apos;s dragging it down. See the evidence. Fix
          the worst offenders.
        </p>
        <a href="/" className={`${NEON_PILL} mt-10 text-sm`}>
          GET MY A.S.S. SCORE&nbsp;→
        </a>
      </section>

      <SiteFooter />
    </div>
  );
}