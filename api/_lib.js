// Shared helpers for the Vercel serverless API proxy.
// Files prefixed with "_" are NOT exposed as routes — this is just a library.
// Each /api/* function injects its secret key server-side and forwards upstream,
// mirroring the dev proxy in vite.config.js so the browser never sees the keys.

export function query(req) {
  const i = req.url.indexOf("?");
  return new URLSearchParams(i >= 0 ? req.url.slice(i + 1) : "");
}

export async function forward(res, targetUrl) {
  try {
    const r = await fetch(targetUrl, { headers: { accept: "application/json" } });
    const body = await r.text();
    res.status(r.status);
    res.setHeader("content-type", r.headers.get("content-type") || "application/json");
    // upstream data is immutable enough to cache briefly at the edge
    res.setHeader("cache-control", "public, max-age=60, s-maxage=120");
    res.send(body);
  } catch {
    res.status(502).json({ error: "Upstream request failed" });
  }
}
