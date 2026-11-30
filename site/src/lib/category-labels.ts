/**
 * SINGLE shared source of truth for the seven public category names rendered
 * anywhere on this site (free preview pills, breakdown rows, /examples cards,
 * how-it-works list). The internal API/JSON keys
 * (filler/boilerplate/infoDensity/repetitive/crossPage/fingerprints/assets)
 * NEVER change and are never rendered as visible text — map them to the
 * public taxonomy HERE and nowhere else.
 *
 * BACKEND LOCKSTEP NOTE (do not delete): the aislopscanner backend keeps its
 * own copy of this table (src/categories.js -> CATEGORY_LABELS) because the
 * paid Full Report is rendered by that separate codebase. Keep the two in
 * lockstep. Verified 2026-10-05: identical mapping, no divergence.
 */
export const CATEGORY_LABELS: Record<string, string> = {
  filler: "COPY",
  boilerplate: "MESSAGING",
  infoDensity: "ORIGINALITY",
  repetitive: "STRUCTURE",
  crossPage: "REPETITION",
  fingerprints: "DESIGN",
  assets: "IMAGERY",
};

/**
 * Public display name for a category key. Falls back to the key itself only
 * for a key that is NOT one of the seven known categories (all seven are
 * mapped above, so rendered output never shows a raw key in practice).
 */
export function categoryLabel(key: string): string {
  return CATEGORY_LABELS[key] ?? key;
}