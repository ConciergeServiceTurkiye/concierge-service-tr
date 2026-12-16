// Cloudflare Pages Function: serves the browser Maps key from an environment variable.
// The key is intended for browser use and must be restricted to our production referrers
// and only the Maps JavaScript API + Places UI Kit in Google Cloud.
export async function onRequest({ request, env }) {
  const url = new URL(request.url);

  if (request.method !== "GET") {
    return new Response("Method not allowed", {
      status: 405,
      headers: { Allow: "GET", "Cache-Control": "no-store" },
    });
  }

  const allowedHosts = new Set([
    "conciergeservice.com.tr",
    "www.conciergeservice.com.tr",
  ]);

  if (!allowedHosts.has(url.hostname)) {
    return Response.json({ error: "Forbidden" }, {
      status: 403,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const key = env.GOOGLE_MAPS_API_KEY;
  if (!key) {
    return Response.json({ error: "Google Maps is not configured." }, {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }

  return Response.json({ key }, {
    headers: {
      "Cache-Control": "no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
