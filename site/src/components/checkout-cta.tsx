/**
 * A.S.S. Score — "checkout CTA": inline email-capture before Stripe.
 *
 * Replaces the old static buy.stripe.com anchor. The buyer clicks the "$12"
 * pill and an inline email field appears (one field + Continue — a single
 * clean step, NO navigation before email entry). On submit the site POSTs
 * { scanId, email } to the backend's /api/v1/order-intent; the backend records
 * a pending order and returns a per-order Stripe Checkout Session URL. The
 * site then navigates the buyer to that checkoutUrl (Stripe checkout), which
 * redirects back to /checkout/success?session_id=… when payment completes.
 *
 * SAME-SESSION UNLOCK (owner-approved Task A, 2026-09-25): before navigating
 * to Stripe, the order id + scan id are persisted in sessionStorage under
 * `ass-checkout-v1` so the /checkout/success route (src/routes/checkout.
 * success.tsx) can verify the completed Stripe session against the backend
 * and open the full report in THIS browser — the email link becomes the
 * return path only. The key const here and the read in the success route are
 * the ONLY two consumers of that storage namespace.
 *
 * PAYWALL GUARDRAIL: this only changes HOW the buyer reaches checkout. The
 * free tier still returns only score/verdict/roast/teasers/breakdown/
 * disclaimer; the full report is still delivered only via the token'd
 * /api/v1/report/:id link after payment (same-session unlock navigates the
 * buyer to the token'd proxy route /report/:scanId?token=…, never the raw
 * API URL). Nothing else about the free/paywall behavior changed.
 *
 * Backend contract (src/routes/orderIntent.js, mirrored here):
 *   200 { orderId, checkoutUrl }  → persist {orderId, scanId}, navigate to
 *       checkoutUrl (a per-order Stripe Checkout Session; success redirects
 *       to /checkout/success?session_id={CHECKOUT_SESSION_ID})
 *   400 { error: { code, message } }  invalid_scan_id / invalid_email
 *   404 { error: { code: "not_found", message } }  unknown scan
 *   503 config_missing / 502 stripe_* → message names the cause
 * The client validates the email shape up front (same regex as the backend,
 * src/email.js) so bad input fails fast, but the BACKEND stays the source of
 * truth — its error.message is rendered verbatim when it 400s.
 */
import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent } from "react";

/** Backend origin — same convention as index.tsx / scan.$id.tsx. */
const API_BASE = "https://ass-score-production.up.railway.app";

/** Same shape as the backend validator (src/email.js): fast-fail mirror. */
const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const MAX_EMAIL_LEN = 254;

/** Same input look as the hero scan form (round, dark, ass focus ring). */
const INPUT_CLS =
  "w-full min-w-0 rounded-full border-2 border-white/15 bg-[#0a0a0a] px-5 py-3.5 text-white placeholder:text-white/35 outline-none transition focus:border-ass/80 disabled:opacity-60";

interface CheckoutCtaProps {
  /** Scan the buyer is buying the full report for (route param / scan state). */
  scanId: string;
  /** "pill" = big CTA band; "lock" = locked-strip pill. */
  variant?: "pill" | "lock";
}

export function CheckoutCta({ scanId, variant = "pill" }: CheckoutCtaProps) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fieldId = useId();

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const label =
    variant === "lock" ? "Unlock the full report — $12" : "GET THE FULL A.S.S. REPORT — $12";
  const cls = variant === "pill" ? "rc-pill" : "rc-lock-pill";

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = email.trim();
    if (trimmed === "") {
      setError("Enter your email to continue to checkout.");
      return;
    }
    if (trimmed.length > MAX_EMAIL_LEN || !EMAIL_RE.test(trimmed)) {
      setError("That doesn't look like an email address — e.g. you@example.com.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/order-intent`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ scanId, email: trimmed }),
      });
      if (res.status === 200) {
        const body = (await res.json().catch(() => ({}))) as {
          orderId?: string;
          checkoutUrl?: string;
        };
        if (typeof body.checkoutUrl === "string" && body.checkoutUrl !== "") {
          // Persist the order BEFORE navigating so /checkout/success can
          // verify the completed session against the backend and open the
          // report in this browser (email becomes the return path only).
          if (typeof body.orderId === "string" && body.orderId !== "") {
            try {
              sessionStorage.setItem(
                "ass-checkout-v1",
                JSON.stringify({ orderId: body.orderId, scanId }),
              );
            } catch {
              // Storage blocked (private mode) — checkout still works; the
              // buyer gets the report link by email as before.
            }
          }
          // Straight to Stripe Checkout. The backend correlates the paying
          // session back to this order via client_reference_id.
          window.location.href = body.checkoutUrl;
          return;
        }
        setError("Checkout is taking a moment — try again in a few seconds.");
        setBusy(false);
        return;
      }
      // Backend is the source of truth for every rejection.
      const body = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
      setError(
        body.error?.message ?? "Couldn't start checkout right now. Try again in a moment.",
      );
    } catch {
      setError("Couldn't reach the checkout server. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
        className={`${cls} cursor-pointer border-0`}
      >
        {label}
      </button>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="inline-flex flex-col items-center gap-2.5"
      aria-label="Enter your email to unlock the full report"
    >
      <label
        htmlFor={fieldId}
        className="font-display text-[11px] uppercase tracking-widest text-white/60"
      >
        Enter your email to continue
      </label>
      <div className="flex w-[min(360px,70vw)] flex-col gap-2 sm:flex-row">
        <input
          ref={inputRef}
          id={fieldId}
          type="text"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError(null);
          }}
          placeholder="you@example.com"
          disabled={busy}
          aria-describedby={error ? `${fieldId}-error` : undefined}
          className={INPUT_CLS}
        />
        <button
          type="submit"
          disabled={busy}
          className="shrink-0 cursor-pointer rounded-full bg-ass px-6 py-3.5 font-display text-sm uppercase tracking-wide text-black transition hover:bg-ass-soft active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 disabled:opacity-60"
        >
          {busy ? "ONE MOMENT…" : "CONTINUE\u00A0→"}
        </button>
      </div>
      {error && (
        <p
          id={`${fieldId}-error`}
          role="alert"
          className="max-w-[360px] text-center text-sm text-red-300"
        >
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={() => {
          setOpen(false);
          setEmail("");
          setError(null);
        }}
        className="cursor-pointer text-xs uppercase tracking-wide text-white/45 underline underline-offset-4 transition hover:text-white/80"
      >
        ← Back
      </button>
    </form>
  );
}