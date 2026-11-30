/**
 * A.S.S. Score — "verdict kit" (reusable composable unit, DESIGN-SPEC §12).
 *
 * The mascot reaction zone: band-colored radial glow, paper speech bubble
 * (band-derived message), the donkey bust, the "prop" score card it holds
 * (live score + verdict), and band-derived accent overlays (stars for
 * celebrate, spark ticks for meh, alarm `!!` for danger). The photo never
 * changes — the treatment carries the reaction (DESIGN-SPEC §9).
 *
 * Contract: /home/team/shared/score-card-redesign/DESIGN-SPEC.md §5.3/§6.4.
 * SVG paths copied verbatim from mock-sources/card-mock.html.
 */
import type { CSSProperties } from "react";

export interface DonkeyMessage {
  l1: string;
  l2: string;
}

interface VerdictKitProps {
  score: number;
  verdict: string;
  accent: string;
  donkey: DonkeyMessage;
  mascotSrc?: string;
  /** Render the "prop" score card overlay. Landing results page passes false —
   * with the full-body photo the card lands at the donkey's feet and reads as
   * part of the artwork; the live score UI on the left stays. Default true
   * (dashboard + bust composition keep the card). */
  showPropCard?: boolean;
}

export function VerdictKit({
  score,
  verdict,
  accent,
  donkey,
  mascotSrc = "/mascot-card-bust.png",
  showPropCard = true,
}: VerdictKitProps) {
  const bandHex = accent.replace("#", "");
  const glow: CSSProperties = {
    background: `radial-gradient(ellipse 60% 55% at 50% 45%, #${bandHex}29, transparent 70%)`,
  };
  return (
    <div className="rc-mascotcol">
      <div className="rc-mglow" style={glow} aria-hidden="true" />
      <div className="rc-bubble">
        <div className="rc-bl1">{donkey.l1}</div>
        <div className="rc-bl2">{donkey.l2}</div>
        <svg
          className="rc-blscrib"
          viewBox="0 0 150 12"
          fill="none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M3 9 C 25 3, 55 11, 80 7 S 130 3, 147 8"
            stroke="#ff3d8e"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <img
        src={mascotSrc}
        alt={`A.S.S. Score donkey reacting to a score of ${score} — ${verdict}`}
        width={800}
        height={940}
      />
      {showPropCard && (
        <div className="rc-propcard">
          <div className="rc-propstrip" style={{ background: accent }}>
            <span>A.S.S. SCORE</span>
            <span>OFFICIAL</span>
          </div>
          <div className="rc-propbody">
            <div className="rc-propnum">{score}</div>
            <div className="rc-propver">{verdict}</div>
          </div>
        </div>
      )}
      <MascotAccents score={score} />
    </div>
  );
}

/** 4-point lime star (celebration accent, score ≤ 24). */
function Star() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 20 20"
      style={{ display: "inline-block", verticalAlign: -4 }}
      aria-hidden="true"
    >
      <path d="M10 0 L12.5 7.5 L20 10 L12.5 12.5 L10 20 L7.5 12.5 L0 10 L7.5 7.5 Z" fill="#d4f000" />
    </svg>
  );
}

/** Alarm `!!` accents (hot-pink) for score ≥ 75. The old white "spark ticks"
 *  (alarm=false branch) were removed 2026-10-23 — they rendered as stray white
 *  quote-like marks floating above the donkey's ears on the results view. */
function SparkTicks() {
  return (
    <svg width="60" height="70" viewBox="0 0 60 70" fill="none" aria-hidden="true">
      <g stroke="#ff3d8e" strokeWidth="7" strokeLinecap="round">
        <path d="M14 8 L14 26" />
        <path d="M46 10 L46 28" />
      </g>
      <text x="14" y="50" fill="#ff3d8e" fontFamily="Anton, Impact, sans-serif" fontSize="20">
        !
      </text>
      <text x="46" y="52" fill="#ff3d8e" fontFamily="Anton, Impact, sans-serif" fontSize="20">
        !
      </text>
    </svg>
  );
}

/**
 * Band-derived accent overlay: score ≤ 24 → lime stars (celebrate),
 * ≥ 75 → hot-pink `!!` (alarm). The white "spark ticks" that used to float
 * above the ears in the ≤ 24 / 25–74 bands are gone (2026-10-23, sticky-bug
 * fix: they read as stray quote marks); the mid band now carries no overlay.
 */
function MascotAccents({ score }: { score: number }) {
  if (score <= 24) {
    return (
      <svg className="rc-accents" viewBox="0 0 404 520" fill="none" aria-hidden="true">
        <g transform="translate(296,24) scale(1.3)">
          <Star />
        </g>
        <g transform="translate(322,96) scale(.8)">
          <Star />
        </g>
      </svg>
    );
  }
  if (score >= 75) {
    return (
      <svg className="rc-accents" viewBox="0 0 404 520" fill="none" aria-hidden="true">
        <g transform="translate(300,18)">
          <SparkTicks />
        </g>
        <g transform="translate(24,36) scale(.9)">
          <SparkTicks />
        </g>
      </svg>
    );
  }
  return null;
}