import { createFileRoute } from "@tanstack/react-router";
import { SiteFooter } from "../components/site-footer";
import { SiteHeader } from "../components/site-header";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [{ title: "A.S.S. Score — Why I Created A.S.S. Score" }],
  }),
  component: AboutPage,
});

/** Landing-page neon pill (verbatim from how-it-works.tsx — design-system contract). */
const NEON_PILL =
  "inline-flex items-center justify-center rounded-full bg-ass px-7 py-3 font-display uppercase tracking-wide text-black transition hover:bg-ass-soft active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70";

/** The four things A.S.S. Score was built to be (owner's dictated labels and
 *  clauses, verbatim: EFFECTIVE / AFFORDABLE / HONEST / FUN). */
const PILLARS: { label: string; desc: string }[] = [
  {
    label: "EFFECTIVE",
    desc: "Actually identify things worth fixing.",
  },
  {
    label: "AFFORDABLE",
    desc: "Accessible to solo builders and small teams.",
  },
  {
    label: "HONEST",
    desc: "Every roast should have evidence behind it.",
  },
  {
    label: "FUN",
    desc: "Website audits don't need to be miserable.",
  },
];

function AboutPage() {

  return (
    <div className="min-h-dvh bg-black text-white">
      <SiteHeader />

      {/* ---------- 1 · Hero ---------- */}
      <section className="relative mx-auto max-w-7xl px-5 pb-10 pt-14 sm:px-8 sm:pt-16 lg:pt-20">
        <div className="relative z-10 mx-auto max-w-3xl text-center">
                    {/* Headline — big first, kicker below it */}
<h1 className="font-display leading-none text-rough">
            <span className="block text-5xl tracking-wide text-white sm:text-6xl lg:text-7xl">
              WHY I CREATED A.S.S. SCORE
            </span>
          </h1>
          {/* Kicker line */}
<p className="mt-4 font-hand text-xl uppercase leading-tight tracking-wide text-ass sm:text-2xl">
            I spent the last year building websites.
          </p>

          {/* Story — my experience → what I noticed */}
          <p className="mx-auto mt-8 max-w-2xl text-base leading-relaxed text-white/90 sm:text-lg">
            Over that time, I spent a lot of it marketing those sites through
            Reddit, X, Product Hunt, Indie Hackers, and other builder
            communities.
          </p>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/90 sm:text-lg">
            And while I was there, I started noticing something:
          </p>
          <p className="mx-auto mt-6 max-w-2xl font-display text-lg leading-relaxed text-white sm:text-xl">
            A lot of people were putting serious time, money, and hope into
            building businesses — but nobody was really helping them figure out
            whether their website was actually any good.
          </p>
        </div>
      </section>

      {/* ---------- 2 · The problem I keep seeing ---------- */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <h2 className="text-center font-display text-3xl uppercase tracking-wide text-white text-rough sm:text-4xl">
          THE PROBLEM I KEEP SEEING
        </h2>
        <p className="mx-auto mt-10 max-w-2xl text-center text-base leading-relaxed text-white/80 sm:text-lg">
          AI has made it incredibly easy to go from:
        </p>
        {/* The from → to progression — plain text spans with → between
            (mirrors the WEBSITE → RULES → MEASUREMENTS → SCORE flow on
            how-it-works). Caps kept as dictated: no uppercase transform. */}
        <div className="mx-auto mt-6 flex max-w-2xl flex-wrap items-center justify-center gap-x-3 gap-y-2">
          <span className="font-display text-xl leading-tight tracking-wide text-white">
            &ldquo;I have an idea.&rdquo;
          </span>
          <span className="text-white/40">→</span>
          <span className="font-display text-xl leading-tight tracking-wide text-white">
            &ldquo;I have a website.&rdquo;
          </span>
        </div>
        <p className="mx-auto mt-6 max-w-2xl text-center text-base leading-relaxed text-white/80 sm:text-lg">
          But getting a website is not the same thing as building a good one.
        </p>
        <p className="mx-auto mt-5 max-w-2xl text-center text-base leading-relaxed text-white/80 sm:text-lg">
          I kept seeing websites that looked polished on the surface but felt
          generic, repetitive, vague, or interchangeable — while the people
          behind them were genuinely trying to build something meaningful.
        </p>
      </section>

      {/* ---------- 3 · So I built A.S.S. Score ---------- */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <h2 className="text-center font-display text-3xl uppercase tracking-wide text-white text-rough sm:text-4xl">
          SO I BUILT A.S.S. SCORE
        </h2>
        <p className="mx-auto mt-10 max-w-2xl text-center text-base leading-relaxed text-white/80 sm:text-lg">
          I wanted something with four non-negotiables:
        </p>

        <div className="mx-auto mt-10 grid max-w-4xl grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((p) => (
            <div
              key={p.label}
              className="rounded-2xl border border-white/10 bg-[#0a0a0a] p-6 text-center"
            >
              <div className="font-display text-xl uppercase tracking-wide text-ass">
                {p.label}
              </div>
              <p className="mt-3 text-sm leading-relaxed text-white/70">
                {p.desc}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-12 text-center font-display text-lg tracking-wide text-ass sm:text-xl">
          A.S.S. = AI Slop Scan.
        </p>
      </section>

      {/* ---------- 4 · The point isn't the roast ---------- */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <h2 className="text-center font-display text-3xl uppercase tracking-wide text-white text-rough sm:text-5xl">
          THE POINT ISN&apos;T THE ROAST
        </h2>
        <p className="mx-auto mt-10 max-w-2xl text-center text-base leading-relaxed text-white/80 sm:text-lg">
          The roast is how we get your attention. The actual goal is to help
          people build better websites.
        </p>
        <p className="mx-auto mt-5 max-w-2xl text-center text-base leading-relaxed text-white/80 sm:text-lg">
          A.S.S. Score is for people building products, businesses, SaaS
          projects, and side projects from scratch — people trying to turn an
          idea into something real.
        </p>
        <p className="mx-auto mt-5 max-w-2xl text-center text-base leading-relaxed text-white/80 sm:text-lg">
          It will call your website out. That&apos;s the deal. But it&apos;s on
          your side — every roast points at something you can actually fix.
        </p>
      </section>

      {/* ---------- 5 · Build something worth building. ---------- */}
      <section className="mx-auto max-w-7xl px-5 pb-16 pt-14 text-center sm:px-8">
        <h2 className="font-display text-3xl uppercase tracking-wide text-white text-rough sm:text-4xl">
          BUILD SOMETHING WORTH BUILDING.
        </h2>
        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/70">
          People deserve useful feedback instead of vague audit language.
        </p>
        <p className="mx-auto mt-12 max-w-3xl font-display text-3xl leading-tight text-white text-rough sm:text-4xl">
          I built something that will tell you if your website looks generic
          or templated, and will tell you how to fix it.
        </p>
        <a href="/" className={`${NEON_PILL} mt-14 text-sm`}>
          GET MY A.S.S. SCORE&nbsp;→
        </a>
      </section>

      <SiteFooter />
    </div>
  );
}