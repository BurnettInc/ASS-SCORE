import { createFileRoute } from "@tanstack/react-router";
import { SiteFooter } from "../components/site-footer";
import { SiteHeader } from "../components/site-header";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [{ title: "A.S.S. Score — Privacy Policy" }],
  }),
  component: PrivacyPage,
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

function PrivacyPage() {


  return (
    <div className="min-h-dvh bg-black text-white">
      <SiteHeader />

      {/* ---------- Privacy Policy content ---------- */}
      <main className="mx-auto max-w-3xl px-5 py-14 sm:px-8 sm:py-16">
        <h1 className="font-display leading-none text-rough">
          <span className="block text-4xl tracking-wide text-white sm:text-5xl">
            PRIVACY POLICY
          </span>
        </h1>
        <p className="mt-4 font-hand text-lg uppercase tracking-wide text-ass">
          Last updated: October 15, 2026
        </p>
        <p className="mt-8 text-base leading-relaxed text-white/80 sm:text-lg">
          A.S.S. Score (&ldquo;we,&rdquo; &ldquo;us&rdquo;) operates
          ass-score.com. This policy explains what data we collect and how we
          use it.
        </p>

        <h2 className="mt-12 font-display text-xl uppercase tracking-wide text-white text-rough sm:text-2xl">
          What we collect
        </h2>
        <ul className="mt-5 space-y-3 text-base leading-relaxed text-white/70">
          <Bullet>Scanned URL, score, and analysis findings when you run a scan</Bullet>
          <Bullet>
            Your email address, if you purchase a report (used to deliver the
            report link)
          </Bullet>
          <Bullet>
            IP address, used to enforce daily scan limits and to deduplicate
            page-view beacons from the same visitor
          </Bullet>
          <Bullet>
            When you visit the site, a first-party analytics beacon records
            your IP address, browser user-agent, the page path, the referring
            page (if any), and a timestamp. We use this only in aggregate
            (e.g. admin page-view statistics and top referrers) and for beacon
            deduplication; visits that look automated or come from known bots
            are recorded separately for spam filtering. Beacon data is
            retained for up to 30 days.
          </Bullet>
          <Bullet>
            When you arrive via a link we tagged for a campaign, we read the
            utm_source, utm_medium, and utm_campaign parameters from the
            landing URL and store them with the same 30-day retention as the
            other visit data. This tells us which posts and campaigns drive
            visits &mdash; it works even in apps that strip the referring
            page, because the tags ride in the URL itself. The values are
            stored only in aggregate for attribution; we never use them to
            build a profile of you.
          </Bullet>
          <Bullet>
            Downloading the share card or using the share text records a
            click-level event (which action happened, for which scan). It is
            recorded server-side like the beacon — timestamp, IP address, and
            browser user-agent — and is retained for up to 30 days.
          </Bullet>
          <Bullet>
            Payment information: handled entirely by Stripe. We never see or
            store your card details.
          </Bullet>
        </ul>

        <h2 className="mt-12 font-display text-xl uppercase tracking-wide text-white text-rough sm:text-2xl">
          What we don&apos;t collect
        </h2>
        <ul className="mt-5 space-y-3 text-base leading-relaxed text-white/70">
          <Bullet>
            We do not use Google Analytics, Meta Pixel, or any other
            third-party analytics or advertising trackers.
          </Bullet>
          <Bullet>
            The first-party beacon described in &ldquo;What we collect&rdquo;
            is the only analytics we operate. We do not use cookies or any
            other tracking for advertising or cross-site profiling.
          </Bullet>
        </ul>

        <h2 className="mt-12 font-display text-xl uppercase tracking-wide text-white text-rough sm:text-2xl">
          How we use your data
        </h2>
        <ul className="mt-5 space-y-3 text-base leading-relaxed text-white/70">
          <Bullet>To generate and deliver your scan report</Bullet>
          <Bullet>To enforce fair-use scan limits</Bullet>
          <Bullet>To fulfill and verify paid orders</Bullet>
        </ul>

        <h2 className="mt-12 font-display text-xl uppercase tracking-wide text-white text-rough sm:text-2xl">
          Data retention
        </h2>
        <p className="mt-5 text-base leading-relaxed text-white/70 sm:text-lg">
          Scan data, rate-limit records, and our own analytics/beacon data are
          automatically deleted 30 days after they are collected. Order
          records — your email address, the Stripe session identifier, and the
          purchase date — are kept as long as needed for accounting. Paid
          report links expire 30 days after purchase: after 30 days the emailed
          link can no longer open the full report.
        </p>

        <h2 className="mt-12 font-display text-xl uppercase tracking-wide text-white text-rough sm:text-2xl">
          Third parties
        </h2>
        <ul className="mt-5 space-y-3 text-base leading-relaxed text-white/70">
          <Bullet>Stripe (payment processing)</Bullet>
          <Bullet>Resend (email delivery)</Bullet>
          <Bullet>
            Railway (backend hosting — stores scanned URLs, IP addresses, and
            order emails)
          </Bullet>
          <Bullet>cto.new (website hosting platform)</Bullet>
          <Bullet>
            Cloudflare (edge / network-layer services — CDN proxy and security
            headers)
          </Bullet>
        </ul>
        <p className="mt-5 text-base leading-relaxed text-white/70">
          None of these parties receive more data than needed to perform their
          function.
        </p>

        <h2 className="mt-12 font-display text-xl uppercase tracking-wide text-white text-rough sm:text-2xl">
          Contact
        </h2>
        <p className="mt-5 text-base leading-relaxed text-white/70 sm:text-lg">
          Questions about this policy or your data:{" "}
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