import { createFileRoute } from "@tanstack/react-router";
import { SiteFooter } from "../components/site-footer";
import { SiteHeader } from "../components/site-header";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [{ title: "A.S.S. Score — Terms of Service" }],
  }),
  component: TermsPage,
});

/** Bullet row — explicit marker so the rendering never depends on list-style
 *  resets (Tailwind Preflight strips UA list markers). */
function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span aria-hidden="true" className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-ass" />
      <span className="min-w-0">{children}</span>
    </li>
  );
}

function TermsPage() {


  return (
    <div className="min-h-dvh bg-black text-white">
      <SiteHeader />

      {/* ---------- Terms of Service content ---------- */}
      <main className="mx-auto max-w-3xl px-5 py-14 sm:px-8 sm:py-16">
        <h1 className="font-display leading-none text-rough">
          <span className="block text-4xl tracking-wide text-white sm:text-5xl">
            TERMS OF SERVICE
          </span>
        </h1>
        <p className="mt-4 font-hand text-lg uppercase tracking-wide text-ass">
          Last updated: October 27, 2026
        </p>
        <p className="mt-8 text-base leading-relaxed text-white/80 sm:text-lg">
          By using ass-score.com (&ldquo;the Service&rdquo;), you agree to these
          terms.
        </p>

        <h2 className="mt-12 font-display text-xl uppercase tracking-wide text-white text-rough sm:text-2xl">
          What the Service does
        </h2>
        <p className="mt-5 text-base leading-relaxed text-white/70 sm:text-lg">
          A.S.S. Score analyzes a website you submit and returns a score and
          findings based on deterministic, rule-based checks. It does not use
          AI models to generate the analysis. The Service does not detect
          whether content was written by AI — it evaluates writing
          quality/pattern signals only, not authorship.
        </p>

        <h2 className="mt-12 font-display text-xl uppercase tracking-wide text-white text-rough sm:text-2xl">
          No guarantee of accuracy
        </h2>
        <p className="mt-5 text-base leading-relaxed text-white/70 sm:text-lg">
          Results are provided &ldquo;as is&rdquo; for informational purposes
          only. We make no guarantee that the score or findings are complete,
          accurate, or suitable for any particular purpose. Decisions you make
          based on your results are your own responsibility.
        </p>

        <h2 className="mt-12 font-display text-xl uppercase tracking-wide text-white text-rough sm:text-2xl">
          Acceptable use
        </h2>
        <ul className="mt-5 space-y-3 text-base leading-relaxed text-white/70">
          <Bullet>
            Not to scan websites you do not have the right to submit
          </Bullet>
          <Bullet>
            Not to abuse or overload the Service (including circumventing scan
            limits)
          </Bullet>
          <Bullet>Not to use the Service for any unlawful purpose</Bullet>
        </ul>

        <h2 className="mt-12 font-display text-xl uppercase tracking-wide text-white text-rough sm:text-2xl">
          Payment
        </h2>
        <p className="mt-5 text-base leading-relaxed text-white/70 sm:text-lg">
          Paid reports are a one-time purchase — $12, processed securely by
          Stripe. See our{" "}
          <a
            href="/refunds"
            className="text-ass underline decoration-ass underline-offset-4 transition hover:brightness-110"
          >
            Refund Policy
          </a>{" "}
          for details on refunds.
        </p>

        <h2 className="mt-12 font-display text-xl uppercase tracking-wide text-white text-rough sm:text-2xl">
          No warranty; limitation of liability
        </h2>
        <p className="mt-5 text-base leading-relaxed text-white/70 sm:text-lg">
          The Service is provided without warranties of any kind. To the
          maximum extent permitted by law, A.S.S. Score is not liable for any
          damages arising from your use of, or inability to use, the Service.
        </p>

        <h2 className="mt-12 font-display text-xl uppercase tracking-wide text-white text-rough sm:text-2xl">
          Changes to these terms
        </h2>
        <p className="mt-5 text-base leading-relaxed text-white/70 sm:text-lg">
          We may update these terms from time to time. Continued use of the
          Service after changes means you accept the updated terms.
        </p>

        <h2 className="mt-12 font-display text-xl uppercase tracking-wide text-white text-rough sm:text-2xl">
          Governing law
        </h2>
        <p className="mt-5 text-base leading-relaxed text-white/70 sm:text-lg">
          These terms are governed by the laws of the State of Texas, without
          regard to conflict-of-law principles.
        </p>

        <h2 className="mt-12 font-display text-xl uppercase tracking-wide text-white text-rough sm:text-2xl">
          Contact
        </h2>
        <p className="mt-5 text-base leading-relaxed text-white/70 sm:text-lg">
          Questions about these terms:{" "}
          <a
            href="mailto:support@ass-score.com"
            className="text-ass underline decoration-ass underline-offset-4 transition hover:brightness-110"
          >
            support@ass-score.com
          </a>
        </p>
      </main>

      <SiteFooter />
    </div>
  );
}