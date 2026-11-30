/**
 * A.S.S. Score — "score kit" (reusable composable unit, DESIGN-SPEC §12).
 *
 * Self-contained DOM/CSS (scoped `.rc-*` classes in src/styles/app.css) so the
 * share-card canvas can embed it at a different scale without touching the
 * result-card code. Band colors are the only dynamic input: pass the accent
 * from bandColor() (single source: backend verdict.js — HIGHER = WORSE).
 *
 * Contract: /home/team/shared/score-card-redesign/DESIGN-SPEC.md §5.3/§5.6.
 */
import type { CSSProperties } from "react";

interface AssMeterProps {
  score: number;
  accent: string;
  /** Meter width cap (px). Hero = 600, breakdown rows size their own grid cell. */
  maxWidth?: number;
}

/**
 * The directional "ass-meter": fill grows with ASS (score%), band-colored,
 * with a `you are here` marker at the score position and explicit
 * LEAST ASS / MAX ASS labels. Never a progress bar — the direction cue is
 * part of the component.
 */
export function AssMeter({ score, accent, maxWidth = 600 }: AssMeterProps) {
  const pct = Math.max(0, Math.min(100, Math.round(score)));
  const style = { "--band": accent } as CSSProperties;
  return (
    <div className="rc-meter" style={{ ...style, maxWidth }}>
      <div className="rc-youhere" style={{ left: `${pct}%` }}>
        you are here
        <svg width="14" height="9" viewBox="0 0 14 9" aria-hidden="true">
          <path
            d="M1 1 L7 8 L13 1"
            stroke="rgba(255,255,255,.8)"
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="rc-mtrack">
        <div className="rc-mfill" style={{ width: `${pct}%`, background: accent }} />
      </div>
      <div className="rc-mends">
        <span>0 · LEAST ASS</span>
        <span className="rc-mmax">MAX ASS · 100 →</span>
      </div>
      <p className="rc-msystem">0 = LEAST ASS · 100 = MAX ASS. LOW IS GOOD. THAT&apos;S THE WHOLE SYSTEM.</p>
    </div>
  );
}

/**
 * Score kit: the giant band-colored Anton score + `/100` + the ass-meter +
 * system legend. Everything derives from score/accent.
 */
export function ScoreKit({ score, accent }: { score: number; accent: string }) {
  return (
    <div className="rc-scorekit">
      <p className="rc-sklabel">
        <span className="rc-spark">✱</span> Your A.S.S. Score <span className="rc-spark">✱</span>
      </p>
      <div className="rc-skline">
        <span className="rc-sknum text-rough" style={{ color: accent }}>
          {score}
        </span>
        <span className="rc-skof">/ 100</span>
      </div>
      <AssMeter score={score} accent={accent} />
    </div>
  );
}

/** Compact ass-meter for the 7 breakdown rows (same direction, smaller). */
export function MiniAssMeter({ score, accent }: { score: number | null; accent: string }) {
  const pct = score === null ? 0 : Math.max(0, Math.min(100, Math.round(score)));
  return (
    <div className="rc-mm">
      <div className="rc-mmtrack">
        <div className="rc-mmfill" style={{ width: `${pct}%`, background: accent }} />
      </div>
    </div>
  );
}

/** ✗ / ! / ✓ verdict glyph by band (pair with the numeric value, never color-only). */
export function assGlyph(score: number | null): { glyph: string; color: string } {
  if (score === null) return { glyph: "", color: "" };
  if (score >= 75) return { glyph: "✗", color: "#f87171" };
  if (score >= 25) return { glyph: "!", color: "#facc15" };
  return { glyph: "✓", color: "#4ade80" };
}