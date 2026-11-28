import { getStore } from "@netlify/blobs";

const COLS = 24;
const ROWS = 24;
const MAX_COMMENT_LENGTH = 120;
const MAX_COMMENTS = 60;
const PIXEL_COOLDOWN_MS = 1200;
const COMMENT_COOLDOWN_MS = 10000;
const COLORS = new Set(["#172033","#f7f5ef","#e8795b","#8fa68a","#6d8ca8","#38bdf8","#a78bfa"]);

function response(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, max-age=0",
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    }
  });
}
function cleanText(value, maxLength) {
  if (typeof value !== "string") return "";
  return value.replace(/[<>]/g, "").replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, maxLength);
}
function validVisitorId(value) {
  return typeof value === "string" && /^[a-f0-9]{32}$/i.test(value);
}
function fallbackName(visitorId) {
  return "Guest_" + visitorId.slice(-4).toUpperCase();
}
function makeGuestName(visitorId, input) {
  return cleanText(input, 18) || fallbackName(visitorId);
}
async function listJson(store, prefix) {
  const result = await store.list({ prefix });
  const values = await Promise.all(result.blobs.map(blob => store.get(blob.key, { type: "json", consistency: "strong" })));
  return values.filter(Boolean);
}
async function loadBoard(store) {
  const [pixels, comments] = await Promise.all([
    listJson(store, "pixels/"),
    listJson(store, "comments/")
  ]);
  const contributorsMap = new Map();
  pixels.forEach(pixel => {
    const existing = contributorsMap.get(pixel.visitorId) || { name: pixel.name, color: pixel.color, count: 0 };
    existing.count += 1;
    existing.name = pixel.name;
    existing.color = pixel.color;
    contributorsMap.set(pixel.visitorId, existing);
  });
  const contributors = [...contributorsMap.entries()]
    .map(([id, item]) => ({ id, ...item }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 12);
  comments.sort((a, b) => Number(b.createdAt) - Number(a.createdAt));
  return {
    cols: COLS,
    rows: ROWS,
    pixels: pixels.filter(item => Number.isInteger(item.x) && Number.isInteger(item.y)),
    comments: comments.slice(0, MAX_COMMENTS),
    contributors
  };
}
async function enforceCooldown(store, action, visitorId, cooldownMs) {
  const key = "cooldowns/" + action + "/" + visitorId;
  const previous = await store.get(key, { type: "json", consistency: "strong" });
  const now = Date.now();
  if (previous && now - Number(previous.at || 0) < cooldownMs) {
    const retryAfter = Math.ceil((cooldownMs - (now - Number(previous.at))) / 1000);
    return retryAfter;
  }
  await store.set(key, JSON.stringify({ at: now }));
  return 0;
}

export default async request => {
  const origin = new URL(request.url).origin;
  const requestOrigin = request.headers.get("origin");
  if (requestOrigin && requestOrigin !== origin) return response({ error: "Origin not allowed." }, 403, origin);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" } });
  const store = getStore({ name: "portfolio-pixel-arena", consistency: "strong" });
  try {
    if (request.method === "GET") {
      return response(await loadBoard(store), 200, origin);
    }
    if (request.method !== "POST") return response({ error: "Use GET or POST." }, 405, origin);
    const length = Number(request.headers.get("content-length") || 0);
    if (length > 3000) return response({ error: "Request too large." }, 413, origin);
    const body = await request.json();
    if (!validVisitorId(body.visitorId)) return response({ error: "Visitor session missing. Please refresh the page." }, 400, origin);
    const name = makeGuestName(body.visitorId, body.displayName);
    const action = body.action;

    if (action === "shoot") {
      const x = Number(body.x), y = Number(body.y), color = typeof body.color === "string" ? body.color.toLowerCase() : "";
      if (!Number.isInteger(x) || x < 0 || x >= COLS || !Number.isInteger(y) || y < 0 || y >= ROWS) {
        return response({ error: "Select a valid square on the canvas." }, 400, origin);
      }
      if (!COLORS.has(color)) return response({ error: "Choose one of the available pixel colors." }, 400, origin);
      const retry = await enforceCooldown(store, "pixel", body.visitorId, PIXEL_COOLDOWN_MS);
      if (retry) return response({ error: "Slow down a little — try another shot in " + retry + " second(s)." }, 429, origin);
      const pixel = { x, y, color, visitorId: body.visitorId, name, placedAt: Date.now() };
      await store.set("pixels/" + x + "-" + y, JSON.stringify(pixel));
      return response(await loadBoard(store), 200, origin);
    }

    if (action === "comment") {
      const message = cleanText(body.message, MAX_COMMENT_LENGTH);
      if (!message) return response({ error: "Write a short comment first." }, 400, origin);
      const retry = await enforceCooldown(store, "comment", body.visitorId, COMMENT_COOLDOWN_MS);
      if (retry) return response({ error: "Please wait " + retry + " second(s) before posting again." }, 429, origin);
      const now = Date.now();
      const commentId = now + "-" + body.visitorId + "-" + Math.random().toString(36).slice(2, 8);
      await store.set("comments/" + commentId, JSON.stringify({ id: commentId, name, message, visitorId: body.visitorId, createdAt: now }));
      const list = await store.list({ prefix: "comments/" });
      const excess = list.blobs.length - MAX_COMMENTS;
      if (excess > 0) {
        const oldest = list.blobs.slice().sort((a, b) => a.key.localeCompare(b.key)).slice(0, excess);
        await Promise.all(oldest.map(blob => store.delete(blob.key)));
      }
      return response(await loadBoard(store), 200, origin);
    }

    return response({ error: "Unknown board action." }, 400, origin);
  } catch (error) {
    console.error("Pixel board error:", error);
    return response({ error: "The shared pixel board is temporarily unavailable." }, 503, origin);
  }
};
