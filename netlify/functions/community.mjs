import { getStore } from "@netlify/blobs";

const COLORS = new Set([
  "#38bdf8", "#a78bfa", "#34d399", "#fb7185", "#fbbf24",
  "#f472b6", "#2dd4bf", "#c084fc", "#60a5fa"
]);
const PRESENCE_TTL_MS = 15000;
const MAX_NAME_LENGTH = 18;

function jsonResponse(data, status = 200, origin = "*") {
  return new Response(status === 204 ? null : JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, max-age=0",
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    }
  });
}

function currentManilaMonth(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit"
  }).formatToParts(date);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  return year + "-" + month;
}

function cleanDisplayName(value, fallback) {
  if (typeof value !== "string") return fallback;
  const cleaned = value.replace(/[<>]/g, "").trim().slice(0, MAX_NAME_LENGTH);
  return cleaned || fallback;
}

export default async (request) => {
  const requestOrigin = request.headers.get("origin");
  const endpointOrigin = new URL(request.url).origin;
  if (requestOrigin && requestOrigin !== endpointOrigin) {
    return jsonResponse({ error: "Origin not allowed." }, 403, endpointOrigin);
  }
  if (request.method === "OPTIONS") return jsonResponse({}, 204, endpointOrigin);
  if (request.method !== "POST") return jsonResponse({ error: "Use POST." }, 405, endpointOrigin);

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 5000) return jsonResponse({ error: "Request too large." }, 413, endpointOrigin);

  try {
    const body = await request.json();
    const visitorId = typeof body.visitorId === "string" ? body.visitorId : "";
    if (!/^[a-f0-9]{32}$/i.test(visitorId)) {
      return jsonResponse({ error: "Invalid anonymous visitor ID." }, 400, endpointOrigin);
    }

    const fallbackName = "Guest-" + visitorId.slice(-4).toUpperCase();
    const displayName = cleanDisplayName(body.displayName, fallbackName);
    const color = COLORS.has(body.color) ? body.color : "#38bdf8";
    const showCursor = body.showCursor === true &&
      Number.isFinite(body.x) && Number.isFinite(body.y);
    const x = showCursor ? Math.max(0, Math.min(1, body.x)) : null;
    const y = showCursor ? Math.max(0, Math.min(1, body.y)) : null;
    const now = Date.now();
    const month = currentManilaMonth(new Date(now));

    // Site-wide storage persists across deploys. Strong consistency is used for current counters.
    const store = getStore({ name: "portfolio-community", consistency: "strong" });

    // One unique key per anonymous browser ID and Manila calendar month.
    // onlyIfNew prevents repeat heartbeats from inflating the monthly count.
    await store.set("visits/" + month + "/" + visitorId, JSON.stringify({ firstSeen: now }), {
      onlyIfNew: true
    });

    await store.set("presence/" + visitorId, JSON.stringify({
      name: displayName,
      color,
      x,
      y,
      showCursor,
      lastSeen: now
    }));

    const likeKey = "likes/" + visitorId;
    if (body.liked === true) {
      await store.set(likeKey, JSON.stringify({ likedAt: now }), { onlyIfNew: true });
    } else {
      await store.delete(likeKey);
    }

    const [monthly, presence, likes] = await Promise.all([
      store.list({ prefix: "visits/" + month + "/" }),
      store.list({ prefix: "presence/" }),
      store.list({ prefix: "likes/" })
    ]);

    const online = [];
    for (const blob of presence.blobs) {
      const person = await store.get(blob.key, { type: "json", consistency: "strong" });
      if (!person || now - Number(person.lastSeen || 0) > PRESENCE_TTL_MS) {
        await store.delete(blob.key);
        continue;
      }
      online.push({
        id: blob.key.slice("presence/".length),
        name: cleanDisplayName(person.name, "Guest"),
        color: COLORS.has(person.color) ? person.color : "#38bdf8",
        x: Number.isFinite(person.x) ? person.x : null,
        y: Number.isFinite(person.y) ? person.y : null,
        showCursor: person.showCursor === true,
        lastSeen: person.lastSeen
      });
    }
    online.sort((a, b) => b.lastSeen - a.lastSeen);

    return jsonResponse({
      month,
      monthlyVisitors: monthly.blobs.length,
      currentViewers: online.length,
      hearts: likes.blobs.length,
      online: online.slice(0, 60),
      refreshedAt: now
    }, 200, endpointOrigin);
  } catch (error) {
    console.error("Portfolio community endpoint error:", error);
    return jsonResponse({ error: "The portfolio community service is temporarily unavailable." }, 503, endpointOrigin);
  }
};
