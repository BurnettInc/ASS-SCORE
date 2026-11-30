// Production server for the A.S.S. Score site: wraps the TanStack Start fetch
// handler (dist/server/server.js) plus static client assets (dist/client) in a
// Bun server — static files first, SSR for the rest. Run `bun run build` first.
//
// PORT: a host that assigns a port (Railway injects PORT) wins; 3000 is only the
// fallback. The sandbox's published preview URL is reverse-proxied to
// 0.0.0.0:3000, so an unset PORT still lands on the port that proxy expects.
// HOST stays pinned to 0.0.0.0 so the process is reachable from outside the
// container — never honour an env var here, a stray value would move the site
// onto loopback and break the public URL.
import { existsSync } from "node:fs";
import handler from "./dist/server/server.js";

const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";
const CLIENT_DIR = `${import.meta.dir}/dist/client`;

// The sudo port takeover below is SANDBOX-ONLY. On the sandbox host several users
// share one machine: provisioning may have started the current server as another
// user, so freeing :3000 needs root to see and signal that listener. In a
// container (Railway) there is exactly one process and no passwordless sudo, so
// the takeover is skipped and a bind failure is reported honestly instead.
// Detection is a positive sandbox marker, never a guess from the port.
const IN_SANDBOX =
  process.env.SITE_SANDBOX === "1" ||
  existsSync("/etc/profile.d/cto-env-vars.sh");

// Free PORT regardless of which user owns the current listener. lsof runs under
// sudo so it can see (and the kill can signal) a process owned by another user;
// the loop waits for the socket to actually release before we bind.
const freePort =
  `for _ in $(seq 1 25); do ` +
  `pids=$(lsof -t -iTCP:${String(PORT)} -sTCP:LISTEN 2>/dev/null || true); ` +
  `if [ -z "$pids" ]; then exit 0; fi; ` +
  `kill $pids 2>/dev/null || true; sleep 0.2; ` +
  `done`;

// Take over the port, re-freeing and retrying if another publish grabbed it in the
// gap between freeing and binding (last publish wins). Bun.serve throws EADDRINUSE
// synchronously, so without this a raced publish would die while the shell already
// reported success.
for (let attempt = 1; ; attempt++) {
  if (IN_SANDBOX) await Bun.$`sudo sh -c ${freePort}`.quiet().nothrow();
  try {
    Bun.serve({
      port: PORT,
      hostname: HOST,
      async fetch(req) {
        const { pathname } = new URL(req.url);
        if (pathname !== "/") {
          const file = Bun.file(CLIENT_DIR + pathname);
          if (await file.exists()) return new Response(file);
        }
        return (handler as { fetch: (r: Request) => Response | Promise<Response> }).fetch(req);
      },
    });
    break;
  } catch (err) {
    if (attempt >= 10) throw err;
    await Bun.sleep(200);
  }
}

console.log(`team-site serving on http://${HOST}:${String(PORT)}`);
