# A.S.S. Score website — production image.
#
# Two stages so the runtime image carries no build tooling: stage 1 installs the
# dev dependencies and runs the Vite/TanStack Start build; stage 2 keeps only the
# built output plus the dependencies the SSR bundle needs at runtime.
#
# Railway: point the service at this directory (site/) and it uses this
# Dockerfile. The container binds $PORT when the platform injects one and falls
# back to 3000 (see serve.ts), so no PORT wiring is required.

# ---------- Stage 1: build ----------
FROM oven/bun:1-alpine AS build
WORKDIR /app
# Dependencies first, so a source-only change reuses the install layer.
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run build

# ---------- Stage 2: runtime ----------
FROM oven/bun:1-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
# Fallback only: Railway (and other PaaS hosts) override PORT at runtime.
ENV PORT=3000
# node_modules is kept because the SSR server bundle resolves a few packages
# (React, TanStack Start internals) at runtime rather than inlining them.
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/serve.ts ./serve.ts
EXPOSE 3000
CMD ["bun", "run", "serve.ts"]
