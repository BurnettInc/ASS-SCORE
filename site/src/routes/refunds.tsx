import { createFileRoute } from "@tanstack/react-router";
import { SiteFooter } from "../components/site-footer";
import { SiteHeader } from "../components/site-header";

export const Route = createFileRoute("/refunds")({
  head: () => ({
    meta: [{ title: "A.S.S. Score — Refund Policy" }],
  }),
  component: RefundsPage,
});

function RefundsPage() {


  return (
    <div className="min-h-dvh bg-black text-white">
      <SiteHeader />

      {/* ---------- Refund Policy content ---------- */}
      <main className="mx-auto max-w-3xl px-5 py-14 sm:px-8 sm:py-16">
        <h1 className="font-display leading-none text-rough">
          <span className="block text-4xl tracking-wide text-white sm:text-5xl">
            REFUND POLICY
          </span>
        </h1>
        <p className="mt-4 font-hand text-lg uppercase tracking-wide text-ass">
          Last updated: October 27, 2026
        </p>
        <p className="mt-8 text-base leading-relaxed text-white/80 sm:text-lg">
          A.S.S. Score reports are a one-time purchase — $12.
        </p>

        <h2 className="mt-12 font-display text-xl uppercase tracking-wide text-white text-rough sm:text-2xl">
          When we issue a refund
        </h2>
        <p className="mt-5 text-base leading-relaxed text-white/70 sm:text-lg">
          If you pay for a report and it fails to deliver — for example, due
          to a technical error on our end — we will issue a full refund.
          Contact{" "}
          <a
            href="mailto:support@ass-score.com"
            className="text-ass underline decoration-ass underline-offset-4 transition hover:brightness-110"
          >
            support@ass-score.com
          </a>{" "}
          with your order details and we&apos;ll resolve it promptly.
        </p>

        <h2 className="mt-12 font-display text-xl uppercase tracking-wide text-white text-rough sm:text-2xl">
          When we don&apos;t issue a refund
        </h2>
        <p className="mt-5 text-base leading-relaxed text-white/70 sm:text-lg">
          Once your report has been successfully delivered, the purchase is
          final. We do not offer refunds based on dissatisfaction with your
          score or findings, since the report reflects the actual analysis of
          the site you submitted.
        </p>

        <h2 className="mt-12 font-display text-xl uppercase tracking-wide text-white text-rough sm:text-2xl">
          How to request a refund
        </h2>
        <p className="mt-5 text-base leading-relaxed text-white/70 sm:text-lg">
          Email{" "}
          <a
            href="mailto:support@ass-score.com"
            className="text-ass underline decoration-ass underline-offset-4 transition hover:brightness-110"
          >
            support@ass-score.com
          </a>{" "}
          with the email address or order used at checkout, and a brief
          description of the issue. We aim to respond within 3 business days.
        </p>
      </main>

      <SiteFooter />
    </div>
  );
}