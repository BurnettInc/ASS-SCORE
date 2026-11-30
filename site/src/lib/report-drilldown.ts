import { useEffect } from "react";

/**
 * Phase 2C drill-down for the /examples embedded reports (client-side,
 * wrapper-scoped).
 *
 * WHY THIS EXISTS — the "buttons are not clickable" defect
 * (owner bug report, 2026-10-09): the GOOD/BAD toggle tabs work, but inside
 * the embedded report every interactive element was dead — the "details →"
 * category cards (#cat-*), the views' "← Back to Dashboard" links, and the
 * fix-first "See the full finding" deep links (#finding-*) only changed
 * location.hash. Root cause: the report pages ship their drill-down as an
 * inline <script>, and the examples embed strips <script> by design
 * (src/lib/examples-embed.ts) so the token stays server-only.
 *
 * This hook ports that inline script's behavior EXACTLY. Source of truth:
 * /home/team/shared/aislopscanner/src/reportHtml.js — the "Phase 2C category
 * drill-down — hash-driven, single document, no dependencies" script at the
 * end of the report HTML:
 *
 *   - KEYS gate:  #cat-<key> opens that category's focused view; unknown
 *     hashes (including #dashboard) fall through to the dashboard.
 *   - Deep links: #finding-<cat>-<n> opens the category AND scrolls to the
 *     exact finding card ($n = within-category ordinal).
 *   - Clone semantics: the view's .cat-view-body is filled by CLONING the
 *     dashboard's own cat-<key> section (the hidden Phase 2C clone-source,
 *     inside div.cat-sources) — same cards, same receipts, no regeneration —
 *     only when the body is empty and the section is not .cat-detail-empty.
 *   - Scroll semantics: dashboard return → window.scrollTo(0,0); category
 *     view (no deep link) → scrollTo(0,0); deep link → the card's
 *     scrollIntoView(); plus the backend's load-time scroll fix for category
 *     hashes.
 *
 * EVERY query is scoped to #examples-report so the handler can never touch
 * host-page DOM (the /examples page's own header/nav/toggle).
 *
 * `mountKey` re-runs the effect whenever the mounted report changes: the GOOD
 * and BAD sections swap the wrapper node entirely on toggle, and the effect
 * must re-grab it + re-apply the current hash against the newly mounted
 * report.
 */
export function useReportDrilldown(mountKey: string): void {
  useEffect(() => {
    const wrapper = document.getElementById("examples-report");
    if (!wrapper) return;
    const dashboard = wrapper.querySelector<HTMLElement>("#dashboard");
    if (!dashboard) return; // guard: no report content (fallback state) — do nothing

    // KEYS mirror the backend's viewKeys
    // (Object.keys(breakdown).map(k => 'cat-' + k.toLowerCase())): the
    // focused views render one per breakdown category with id="view-<anchor>".
    const KEYS = Array.from(wrapper.querySelectorAll<HTMLElement>(".cat-view"))
      .map((v) => v.id.replace(/^view-/, ""))
      .filter(Boolean);

    function currentTarget(): { key: string; finding: string | null } | null {
      const h = (location.hash || "").replace(/^#/, "");
      if (KEYS.includes(h)) return { key: h, finding: null };
      // Deep-link into ONE finding card: #finding-<cat>-<n>. <cat> must be a
      // real category (KEYS gate) — unknown hashes fall through to the
      // dashboard. The <n> is the within-category ordinal, matching the card's
      // id in the clone-source and its "Finding n" badge.
      const m = /^finding-([a-z0-9]+)-(\d+)$/.exec(h);
      if (m) {
        const full = "cat-" + m[1];
        if (KEYS.includes(full)) return { key: full, finding: h };
      }
      return null;
    }

    function showDashboard() {
      dashboard.hidden = false;
      wrapper.querySelectorAll<HTMLElement>(".cat-view").forEach((v) => {
        v.hidden = true;
      });
      window.scrollTo(0, 0);
    }

    function openView(key: string, finding: string | null) {
      const view = wrapper.querySelector<HTMLElement>(`#view-${key}`);
      if (!dashboard || !view) return;
      const body = view.querySelector<HTMLElement>(".cat-view-body");
      const section = wrapper.querySelector<HTMLElement>(`#${key}`);
      if (
        body &&
        section &&
        !body.firstElementChild &&
        section.className.indexOf("cat-detail-empty") === -1
      ) {
        const clone = section.cloneNode(true) as HTMLElement;
        clone.removeAttribute("id");
        body.appendChild(clone);
      }
      dashboard.hidden = true;
      wrapper.querySelectorAll<HTMLElement>(".cat-view").forEach((v) => {
        v.hidden = v !== view;
      });
      // Deep link: scroll to the exact finding card inside the opened view
      // (the clone keeps the card's id). Fall back to the view top otherwise.
      if (finding) {
        const el = view.querySelector<HTMLElement>(`#${finding}`);
        if (el) {
          el.scrollIntoView();
          return;
        }
      }
      window.scrollTo(0, 0);
    }

    function apply() {
      const t = currentTarget();
      if (t) openView(t.key, t.finding);
      else showDashboard();
    }

    apply();
    window.addEventListener("hashchange", apply);
    // Mirror the backend's load-time scroll fix: category-level hashes keep
    // the scroll-to-top on load (deep finding hashes land on the card, no
    // scroll reset needed).
    const onLoad = () => {
      const t = currentTarget();
      if (t && !t.finding) window.scrollTo(0, 0);
    };
    window.addEventListener("load", onLoad);
    return () => {
      window.removeEventListener("hashchange", apply);
      window.removeEventListener("load", onLoad);
    };
  }, [mountKey]);
}