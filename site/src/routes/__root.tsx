import { HeadContent, Outlet, Scripts, createRootRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";

import appCss from "~/styles/app.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "A.S.S. Score — Is your website A.S.S.?" },
      {
        name: "description",
        content:
          "Get your A.S.S. Score and find out exactly how badly your website sucks. Deterministic, rule-based content analysis. No AI models.",
      },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Anton&family=Caveat:wght@500;600;700&family=Inter:wght@400;500;600;700;800&display=swap",
      },
      { rel: "stylesheet", href: appCss },
    ],
  }),
  notFoundComponent: () => <div>Page not found</div>,
  component: RootComponent,
});

function RootComponent() {
  return (
    <RootDocument>
      <Outlet />
    </RootDocument>
  );
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        {/* Shared inline SVG filter: rough hand-painted edges for display
            type. Referenced by .text-rough (src/styles/app.css). Kept
            zero-size + absolute so it never paints; must NOT be display:none
            or browsers drop the filter reference. */}
        <svg
          width="0"
          height="0"
          className="absolute h-0 w-0 overflow-hidden"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <filter
              id="ass-grunge"
              x="-10%"
              y="-12%"
              width="120%"
              height="124%"
              colorInterpolationFilters="sRGB"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.9"
                numOctaves="2"
                seed="4"
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="2.5"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
        <Scripts />
      </body>
    </html>
  );
}