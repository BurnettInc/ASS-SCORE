import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteFooter } from "../components/site-footer";
import { SiteHeader } from "../components/site-header";
/**
 * /checkout/success — the post-payment landing page (owner-approved Task A,
 * 2026-09-25). Stripe's Checkout redirects here with ?session_id= after
 * payment; this page verifies the session server-side and unlocks the full
 * report in the SAME browser session — the emailed token'd link becomes the
 * return path only.
 *
 * Flow:
 *   1. Read ?session_id= (browser URL) + the order persisted by the checkout
 *      CTA (sessionStorage "ass-checkout-v1" -> {orderId, scanId}).
 *   2. POST /api/v1/orders/:orderId/verify {sessionId} — the same-session
 *      server-side check (backend fetches the session from Stripe; the
 *      redirect query param is never trusted).
 *   3. fulfilled → parse the reportUrl down to the site's proxy route
 *      (/report/:scanId?token=…) and navigate there — never the raw API URL.
 *   4. pending → poll GET /api/v1/orders/:orderId every 3s (up to 40 tries,
 *      ~2 min) while showing an "Unlocking your report…" state.
 *   5. verify 502 (Stripe briefly unreachable) → fall back to the DB-only
 *      status polling rather than erroring. 404 on either route → the inbox
 *      fallback state. Poll timeout → the inbox fallback state.
 *
 * Direct visits (fresh tab / no sessionStorage / no session_id) land in the
 * inbox fallback state: the report is also being emailed to the address given
 * at checkout, no raw backend strings or report URLs are ever rendered here.
 * Refresh mid-flow is safe: verify + status are idempotent and sessionStorage
 * persists, so the page just resumes.
 */
export const Route = createFileRoute("/checkout/success")({
  head: () => ({
    meta: [{ title: "A.S.S. Score — Payment Confirmed" }],
  }),
  component: CheckoutSuccessPage,
});

/** Backend origin — same convention as index.tsx / scan.$id.tsx. */
const API_BASE = "https://ass-score-production.up.railway.app";

/** sessionStorage namespace — sole consumer pair with checkout-cta.tsx. */
const ORDER_STORAGE_KEY = "ass-checkout-v1";

const POLL_MS = 3000;
const MAX_POLL_TRIES = 40;

/** Landing-page neon pill (verbatim from index.tsx — design-system contract). */
const NEON_PILL =
  "inline-flex items-center justify-center rounded-full bg-ass px-7 py-3 font-display uppercase tracking-wide text-black transition hover:bg-ass-soft active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70";

interface StoredOrder {
  orderId?: unknown;
  scanId?: unknown;
}

type PageState =
  | { kind: "checking" } // initial beat; reading URL + storage
  | { kind: "unlocking" } // verify / polling in progress
  | { kind: "inbox" } // fallback: report is also in the buyer's email
  | { kind: "open" }; // brief beat before navigating to the report

/** Verify-response shape (src/routes/orders.js, mirrored here). */
interface VerifyResponse {
  status?: unknown;
  scanId?: unknown;
  reportUrl?: unknown;
}

/** Strip a backend reportUrl down to the site's token'd proxy path:
 *  https://ass-score.com/api/v1/report/<id>?token=<t>
 *  → /report/<id>?token=<t>. The proxy route never shows the raw API URL. */
function toProxyPath(reportUrl: string): string | null {
  try {
    const u = new URL(reportUrl);
    const m = u.pathname.match(/\/api\/v1\/report\/([^/]+)\/?$/);
    const token = u.searchParams.get("token") ?? "";
    if (!m || token === "") return null;
    return `/report/${encodeURIComponent(m[1])}?token=${encodeURIComponent(token)}`;
  } catch {
    return null;
  }
}

function CheckoutSuccessPage() {
  const [state, setState] = useState<PageState>({ kind: "checking" });
  const [scanId, setScanId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    // Everything below is browser-only; this effect never runs on the server.
    const params = new URLSearchParams(window.location.search);
    const sessionId = (params.get("session_id") ?? "").trim();

    let stored: StoredOrder | null = null;
    try {
      const raw = window.sessionStorage.getItem(ORDER_STORAGE_KEY);
      if (raw) stored = JSON.parse(raw) as StoredOrder;
    } catch {
      stored = null;
    }
    const orderId = typeof stored?.orderId === "string" ? stored.orderId : null;
    const storedScanId =
      typeof stored?.scanId === "string" ? stored.scanId : null;
    if (storedScanId) setScanId(storedScanId);

    const showInbox = () => {
      if (!cancelled) setState({ kind: "inbox" });
    };

    // Direct visit / fresh tab (or missing session id): no same-session
    // unlock is possible — the report is also in the buyer's email.
    if (!orderId || !sessionId) {
      showInbox();
      return;
    }

    /** Navigate to the site's token'd report proxy (never the raw API URL). */
    const openReport = (reportUrl: unknown, fallbackScanId?: unknown) => {
      if (cancelled) return;
      if (typeof fallbackScanId === "string" && fallbackScanId !== "") {
        setScanId(fallbackScanId); // in case the proxy path cannot be built
      }
      if (typeof reportUrl !== "string") {
        showInbox();
        return;
      }
      const proxyPath = toProxyPath(reportUrl);
      if (!proxyPath) {
        showInbox(); // unparseable report URL — the email has the working link
        return;
      }
      setState({ kind: "open" });
      window.location.href = proxyPath;
    };

    const startPolling = () => {
      let tries = 0;
      const tick = async () => {
        if (cancelled) return;
        tries += 1;
        try {
          const res = await fetch(
            `${API_BASE}/api/v1/orders/${encodeURIComponent(orderId)}`,
          );
          if (res.status === 200) {
            const body = (await res.json().catch(() => ({}))) as VerifyResponse;
            if (body?.status === "fulfilled") {
              openReport(body.reportUrl, body.scanId);
              return;
            }
            // still pending — keep polling
          } else if (res.status === 404) {
            showInbox(); // order vanished — the email link is the fallback
            return;
          }
          // network/5xx — retry; the status route is DB-only and cheap.
        } catch {
          // network failure — retry
        }
        if (tries >= MAX_POLL_TRIES) {
          showInbox(); // ~2 min without fulfillment — the email has the link
          return;
        }
        if (!cancelled) timer = setTimeout(tick, POLL_MS);
      };
      if (!cancelled) timer = setTimeout(tick, POLL_MS);
    };

    // 1. Immediate same-session verification (fast path when the webhook /
    //    operator sweep hasn't flipped the order yet).
    (async () => {
      if (cancelled) return;
      setState({ kind: "unlocking" });
      try {
        const res = await fetch(
          `${API_BASE}/api/v1/orders/${encodeURIComponent(orderId)}/verify`,
          {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ sessionId }),
          },
        );
        if (res.status === 200) {
          const body = (await res.json().catch(() => ({}))) as VerifyResponse;
          if (body?.status === "fulfilled") {
            openReport(body.reportUrl, body.scanId);
            return;
          }
          // pending (session exists but not paid yet) → poll
        } else if (res.status === 404) {
          showInbox(); // unknown order — the email link is the fallback
          return;
        }
        // 400 invalid_session / 502 stripe_* / 503 / 5xx → fall back to the
        // DB-only status poll instead of erroring (Stripe may be briefly
        // unreachable; the order row still exists and can flip any time).
      } catch {
        // network failure — the DB-only poll still works
      }
      startPolling();
    })();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, []);


  return (
    <div className="min-h-dvh bg-black text-white">
      <SiteHeader />

      {/* ---------- Body ---------- */}
      <main className="mx-auto max-w-7xl px-5 pt-10 sm:px-8">
        {(state.kind === "checking" || state.kind === "unlocking") && (
          <div
            role="status"
            aria-live="polite"
            className="mx-auto mt-14 max-w-2xl rounded-2xl border border-ass/40 bg-ass/10 px-6 py-12 text-center"
          >
            <span className="mx-auto mb-5 block h-2.5 w-2.5 animate-pulse rounded-full bg-ass" />
            <p className="font-display text-xl uppercase tracking-wide text-ass-soft">
              Unlocking your report…
            </p>
            <p className="mt-3 text-sm text-white/60">
              Hang tight — we&apos;re digging it out of the pile.
            </p>
          </div>
        )}

        {state.kind === "inbox" && (
          <div
            className="mx-auto mt-14 max-w-2xl rounded-2xl border border-white/10 bg-[#0a0a0a] px-6 py-12 text-center"
            role="status"
          >
            <p className="font-display text-3xl uppercase tracking-wide text-white text-rough">
              Your report is ready.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-white/60">
              It couldn&apos;t be opened in this browser. We&apos;ve also
              emailed your report link to the address on your order — check
              your inbox (and spam). If it doesn&apos;t arrive, email{" "}
              <a
                href="mailto:support@ass-score.com"
                className="text-ass underline decoration-ass underline-offset-4 transition hover:brightness-110"
              >
                support@ass-score.com
              </a>{" "}
              and we&apos;ll get your link to you. Your order is recorded and
              safe. Your report link works for 30 days after purchase.
            </p>
            <a href="/" className={`${NEON_PILL} mt-7 text-sm`}>
              GET MY A.S.S. SCORE{"\u00A0"}→
            </a>
            {scanId && (
              <p className="mt-4">
                <a
                  href={`/scan/${encodeURIComponent(scanId)}`}
                  className="text-xs uppercase tracking-widest text-white/50 underline underline-offset-4 transition hover:text-white/90"
                >
                  ← Back to your scan result
                </a>
              </p>
            )}
          </div>
        )}

        {state.kind === "open" && (
          <div className="mx-auto mt-14 max-w-2xl rounded-2xl border border-ass/40 bg-ass/10 px-6 py-12 text-center">
            <span className="mx-auto mb-5 block h-2.5 w-2.5 animate-pulse rounded-full bg-ass" />
            <p className="font-display text-xl uppercase tracking-wide text-ass-soft">
              Opening your report…
            </p>
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}