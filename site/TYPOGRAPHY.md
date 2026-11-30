# A.S.S. Score — Typography System

The brand is **deliberately rough, loud, and meme-like** — not a clean SaaS look.
This file is the canonical reference for every page on the site (landing, and
future How It Works / Examples / About pages). If a page doesn't follow this
system, it's wrong.

Fonts load once in `src/routes/__root.tsx` (Google Fonts): **Anton**,
**Caveat** (wght 500;600;700), **Inter** (wght 400..800). Map to Tailwind
tokens in `src/styles/app.css` `@theme`:

```css
--font-display: "Anton", "Impact", "Arial Black", sans-serif;
--font-hand: "Caveat", "Comic Sans MS", cursive;
--font-sans: "Inter", ui-sans-serif, system-ui, ...;
```

## The four tiers

| Tier | Use for | Font | Classes |
|------|---------|------|---------|
| 1 — Display | h1 / h2 / logo text mark / big section titles | **Anton**, uppercase, `tracking-wide` | `font-display` + `.text-rough` on the big display type (hero h1 lines, scan h2, nav logo) |
| 2 — Annotation | scribbled marker notes (hero annotations, "Ready when you are.") | **Caveat**, uppercase | `font-hand` |
| 3 — Body / nav / caption | nav links, body copy, captions, input, footer, meta | **Inter** | default (`font-sans`) |
| 4 — Buttons | CTAs (nav pill, hero CTA, scan button) | **Anton**, bold, blocky, slightly condensed | `font-display` via `NEON_PILL` — **never** `.text-rough` |

## Canonical utility classes (src/styles/app.css)

Always available for new pages, defined in `@layer utilities`:

- `.text-rough` — subtle hand-painted edge treatment for display type.
  Applies the inline SVG filter `#ass-grunge` (defined in `__root.tsx`):
  `feTurbulence` (fractalNoise, baseFrequency 0.9, numOctaves 2, seed 4) +
  `feDisplacementMap` scale 2.5. Rough, uneven edges; legibility first.
  Falls back to plain Anton if the filter is missing/unsupported — no data loss.
- `.type-display` — display tier: `var(--font-display)`, uppercase, `0.025em` tracking.
- `.type-note` — annotation tier: `var(--font-hand)`, uppercase, `0.025em` tracking.
- `.type-body` — body tier: `var(--font-sans)`.

The SVG filter must stay **inline in the document** and **not** `display:none`
(browsers drop filter references from hidden elements; a `display:none` svg =
no roughness). It is rendered as a zero-size absolutely-positioned `<svg>` in
`src/routes/__root.tsx`, so every route inherits it.

## How to tune the roughness

Edit the `<filter>` in `__root.tsx`:
- `scale` on `feDisplacementMap` (2–4) = max edge wobble in px. Higher = rougher.
- `baseFrequency` on `feTurbulence` (~0.6–1.2) = noise grain size.
- `seed` = fixed noise pattern (deterministic across reloads; change to vary).

Keep it subtle — if a headline stops reading crisply at a glance, it's too strong.

## DO-NOT list

1. **No clean geometric/grotesque sans (Helvetica, Arial, Inter, Poppins,
   Montserrat, …) for headlines.** Bold display type is Anton + roughness only.
2. **No italic-sans fake handwriting.** Annotations are Caveat (marker scribble),
   never an italicized Inter/Arial.
3. **No grunge/brush texture on buttons** (or nav links, body copy, the input,
   or the score-card SVG text). Buttons are plain Anton — punchy, blocky, legible.
4. **No new fonts** unless a specific glyph/weight is missing for the effect.
5. **Don't move the filter SVG** out of `__root.tsx`, and never `display:none` it.
6. **Inter stays for body/nav** — the clean/rough contrast is intentional.

## Future pages (How It Works, Examples, About)

Must use these tokens/classes: headings `font-display` (+ `.text-rough` for the
big ones), annotations `font-hand`, body/nav Inter, CTAs reusing `NEON_PILL`.
Follow this file; update it if the system evolves.