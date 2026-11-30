import { createFileRoute } from "@tanstack/react-router";
import { SiteFooter } from "../components/site-footer";
import { SiteHeader } from "../components/site-header";

export const Route = createFileRoute("/support")({
  head: () => ({
    meta: [{ title: "A.S.S. Score — Support / Contact" }],
  }),
  component: SupportPage,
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

function SupportPage() {


  return (
    <div className="min-h-dvh bg-black text-white">
      <SiteHeader />

      {/* ---------- Support / Contact content ---------- */}
      <main className="mx-auto max-w-3xl px-5 py-14 sm:px-8 sm:py-16">
        <h1 className="font-display leading-none text-rough">
          <span className="block text-4xl tracking-wide text-white sm:text-5xl">
            SUPPORT / CONTACT
          </span>
        </h1>
        <p className="mt-8 text-base leading-relaxed text-white/80 sm:text-lg">
          Need help with a scan, a report, or a payment? Email us at{" "}
          <a
            href="mailto:support@ass-score.com"
            className="text-ass underline decoration-ass underline-offset-4 transition hover:brightness-110"
          >
            support@ass-score.com
          </a>{" "}
          and we&apos;ll get back to you within 3 business days.
        </p>

        <h2 className="mt-12 font-display text-xl uppercase tracking-wide text-white text-rough sm:text-2xl">
          Before you email, this may save you time
        </h2>
        <ul className="mt-5 space-y-3 text-base leading-relaxed text-white/70">
          <Bullet>
            Didn&apos;t receive your report? Check your spam folder first —
            it&apos;s sent from no-reply@ass-score.com.
          </Bullet>
          <Bullet>
            Refund questions? See our{" "}
            <a
              href="/refunds"
              className="text-ass underline decoration-ass underline-offset-4 transition hover:brightness-110"
            >
              Refund Policy
            </a>
            .
          </Bullet>
          <Bullet>
            Questions about how scoring works? See our{" "}
            <a
              href="/terms"
              className="text-ass underline decoration-ass underline-offset-4 transition hover:brightness-110"
            >
              Terms of Service
            </a>
            .
          </Bullet>
        </ul>
      </main>

      <SiteFooter />
    </div>
  );
}