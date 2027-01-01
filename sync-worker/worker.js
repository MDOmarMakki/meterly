/* Meterly sync worker.
   Stores encrypted blobs only. It never receives prompts, code or passphrases. */
const MAX_BODY_BYTES = 512 * 1024;
const MIN_WRITE_INTERVAL_MS = 2000;

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, PUT, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400"
  };
}
function json(body, status) {
  return new Response(JSON.stringify(body), {
    status: status || 200,
    headers: { "Content-Type": "application/json", ...corsHeaders() }
  });
}
async function hashId(id) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(id));
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }
    if (url.pathname === "/health" && request.method === "GET") {
      return json({ ok: true, service: "meterly-sync", stores: "ciphertext only" });
    }
    const match = url.pathname.match(/^\/sync\/([a-f0-9]{64})$/);
    if (!match) return json({ error: "Not found" }, 404);
    if (!env.DB) return json({ error: "D1 binding DB is not configured" }, 500);
    const key = await hashId(match[1]);

    if (request.method === "GET") {
      const row = await env.DB.prepare(
        "SELECT payload, updated_at FROM sync_blobs WHERE id = ?"
      ).bind(key).first();
      if (!row) return json({ error: "No synced data for this id" }, 404);
      return json({ payload: row.payload, updatedAt: row.updated_at });
    }

    if (request.method === "PUT") {
      const length = Number(request.headers.get("content-length") || 0);
      if (length > MAX_BODY_BYTES) return json({ error: "Payload too large" }, 413);
      const text = await request.text();
      if (text.length > MAX_BODY_BYTES) return json({ error: "Payload too large" }, 413);
      let body;
      try { body = JSON.parse(text); } catch (e) { return json({ error: "Invalid JSON" }, 400); }
      if (!body || typeof body.payload !== "string" || body.payload.length < 20) {
        return json({ error: "Missing encrypted payload" }, 400);
      }
      let parsed;
      try { parsed = JSON.parse(body.payload); } catch (e) { return json({ error: "Payload must be encrypted JSON" }, 400); }
      if (!parsed || parsed.v !== 1 || !parsed.salt || !parsed.iv || !parsed.data) {
        return json({ error: "Payload must be an encrypted v1 blob" }, 400);
      }
      const existing = await env.DB.prepare(
        "SELECT updated_at FROM sync_blobs WHERE id = ?"
      ).bind(key).first();
      const now = Date.now();
      if (existing && now - Number(existing.updated_at) < MIN_WRITE_INTERVAL_MS) {
        return json({ error: "Please wait a moment before pushing again" }, 429);
      }
      await env.DB.prepare(
        "INSERT INTO sync_blobs (id, payload, updated_at, size) VALUES (?, ?, ?, ?) " +
        "ON CONFLICT(id) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at, size = excluded.size"
      ).bind(key, body.payload, now, body.payload.length).run();
      return json({ ok: true, updatedAt: now, size: body.payload.length });
    }

    return json({ error: "Method not allowed" }, 405);
  }
};
