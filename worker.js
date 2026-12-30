const ALLOWED_SERVICES = new Set(["Home cleaning","Office cleaning","Detailed cleaning","Not sure yet"]);
const ALLOWED_PROPERTIES = new Set(["","House","Apartment","Office","Other"]);
const PREVIEW_HOST = "northstar-functional-practice-web-development-studio.w7543562.workers.dev";
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_SECONDS = 3600;
const BACKUP_RETENTION_DAYS = 30;

async function hashClientIp(ip) {
  const bytes = new TextEncoder().encode("northstar-practice-rate-limit-v1:" + ip);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}


async function createDatabaseBackup(env, scheduledTime = Date.now()) {
  const tableNames = ["enquiries", "enquiry_audit_log", "submission_rate_limits"];
  const tables = {};
  for (const table of tableNames) {
    const schema = await env.DB.prepare(
      "SELECT sql FROM sqlite_master WHERE type = 'table' AND name = ?"
    ).bind(table).first();
    if (!schema?.sql) throw new Error("Backup schema missing for " + table);
    const rows = await env.DB.prepare("SELECT * FROM " + table).all();
    tables[table] = { schema: schema.sql, rows: rows.results || [] };
  }

  const tablePlaceholders = tableNames.map(() => "?").join(", ");
  const indexesResult = await env.DB.prepare(
    "SELECT name, tbl_name, sql FROM sqlite_master WHERE type = 'index' AND tbl_name IN (" + tablePlaceholders + ") AND sql IS NOT NULL ORDER BY name"
  ).bind(...tableNames).all();
  const triggersResult = await env.DB.prepare(
    "SELECT name, tbl_name, sql FROM sqlite_master WHERE type = 'trigger' AND tbl_name IN (" + tablePlaceholders + ") ORDER BY name"
  ).bind(...tableNames).all();
  const indexes = indexesResult.results || [];
  const triggers = triggersResult.results || [];

  const backup = {
    format: "northstar-d1-json-backup-v2",
    database: "northstar-practice-enquiries",
    created_at: new Date(scheduledTime).toISOString(),
    tables,
    indexes,
    triggers
  };
  const serialized = JSON.stringify(backup);
  const key = "daily/" + new Date(scheduledTime).toISOString().replace(/[:.]/g, "-") + ".json";
  await env.BACKUPS.put(key, serialized, {
    httpMetadata: { contentType: "application/json" },
    customMetadata: { database: "northstar-practice-enquiries", format: "northstar-d1-json-backup-v2" }
  });

  const uploaded = await env.BACKUPS.get(key);
  if (!uploaded) throw new Error("Backup verification failed: uploaded object is missing");
  const uploadedText = await uploaded.text();
  if (uploadedText !== serialized) throw new Error("Backup verification failed: uploaded content does not match");
  const verified = JSON.parse(uploadedText);
  if (verified.format !== "northstar-d1-json-backup-v2" ||
      Object.keys(verified.tables || {}).length !== tableNames.length ||
      !Array.isArray(verified.indexes) || !Array.isArray(verified.triggers)) {
    throw new Error("Backup verification failed: required backup sections are missing");
  }

  return {
    key,
    format: verified.format,
    table_count: tableNames.length,
    index_count: indexes.length,
    trigger_count: triggers.length,
    row_counts: Object.fromEntries(tableNames.map(name => [name, tables[name].rows.length]))
  };
}

async function pruneOldDatabaseBackups(env, now = Date.now()) {
  const cutoff = now - BACKUP_RETENTION_DAYS * 24 * 60 * 60 * 1000;
  let cursor;
  let deleted = 0;
  do {
    const page = await env.BACKUPS.list({ prefix: "daily/", limit: 1000, ...(cursor ? { cursor } : {}) });
    const expiredKeys = (page.objects || []).filter(object => {
      if (!object.key.startsWith("daily/") || !object.key.endsWith(".json")) return false;
      const stamp = object.key.slice(6, -5);
      if (stamp.length !== 24) return false;
      const iso = stamp.slice(0, 10) + "T" + stamp.slice(11, 13) + ":" + stamp.slice(14, 16) + ":" + stamp.slice(17, 19) + "." + stamp.slice(20, 23) + "Z";
      const timestamp = Date.parse(iso);
      return Number.isFinite(timestamp) && timestamp < cutoff;
    }).map(object => object.key);
    if (expiredKeys.length) {
      await env.BACKUPS.delete(expiredKeys);
      deleted += expiredKeys.length;
    }
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  return { deleted, retention_days: BACKUP_RETENTION_DAYS };
}

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers } });
}
function isAdministrator(request) {
  return (request.headers.get("Cf-Access-Authenticated-User-Email") || "").trim().toLowerCase() === "w7543562@gmail.com";
}
function allowedOrigin(origin) {
  if (!origin) return false;
  try {
    const url = new URL(origin);
    return url.protocol === "https:" && (url.hostname === PREVIEW_HOST || /^[a-f0-9]{8}-web-development-studio\.w7543562\.workers\.dev$/.test(url.hostname));
  } catch { return false; }
}

export default {
  async scheduled(controller, env, ctx) {
    ctx.waitUntil((async () => {
      await createDatabaseBackup(env, controller.scheduledTime);
      await pruneOldDatabaseBackups(env, controller.scheduledTime);
    })());
  },
  async fetch(request, env) {
    const url = new URL(request.url);

    // Every admin API route requires the expected identity from Cloudflare Access.
    if (url.pathname.startsWith("/admin/api/") && !isAdministrator(request)) {
      return json({ error: "Administrator access required." }, 403);
    }

    if (url.pathname === "/admin/api/backup" && request.method === "POST") {
      try {
        const result = await createDatabaseBackup(env, Date.now());
        return json({ ok: true, backup: result });
      } catch {
        return json({ error: "Backup failed. No success was recorded." }, 500);
      }
    }

    if (url.pathname === "/admin/api/audit-log" && request.method === "GET") {
      try {
        const result = await env.DB.prepare(
          "SELECT id, enquiry_id, old_status, new_status, actor_email, created_at FROM enquiry_audit_log ORDER BY created_at DESC LIMIT 100"
        ).all();
        return json({ ok: true, events: result.results || [] });
      } catch {
        return json({ error: "Could not load audit history." }, 500);
      }
    }

    if (url.pathname === "/admin/api/enquiries" && request.method === "GET") {
      try {
        const result = await env.DB.prepare(
          "SELECT id, name, email, phone, service, property, preferred_date, details, status, created_at FROM enquiries ORDER BY created_at DESC LIMIT 200"
        ).all();
        return json({ ok: true, enquiries: result.results || [] });
      } catch {
        return json({ error: "Could not load enquiries." }, 500);
      }
    }

    const statusMatch = url.pathname.match(/^\/admin\/api\/enquiries\/(\d+)$/);
    if (statusMatch && request.method === "PATCH") {
      let data;
      try { data = await request.json(); } catch { return json({ error: "Invalid JSON." }, 400); }
      if (!["new", "contacted", "closed"].includes(data.status)) return json({ error: "Invalid status." }, 400);
      try {
        const enquiryId = Number(statusMatch[1]);
        const existing = await env.DB.prepare("SELECT status FROM enquiries WHERE id = ?").bind(enquiryId).first();
        if (!existing) return json({ error: "Enquiry not found." }, 404);
        if (existing.status === data.status) return json({ ok: true, unchanged: true });
        const actor = (request.headers.get("Cf-Access-Authenticated-User-Email") || "unknown").slice(0, 254);
        await env.DB.batch([
          env.DB.prepare("UPDATE enquiries SET status = ? WHERE id = ?").bind(data.status, enquiryId),
          env.DB.prepare("INSERT INTO enquiry_audit_log (enquiry_id, action, old_status, new_status, actor_email) VALUES (?, 'status_changed', ?, ?, ?)")
            .bind(enquiryId, existing.status, data.status, actor)
        ]);
        return json({ ok: true });
      } catch { return json({ error: "Could not update enquiry." }, 500); }
    }

    if (url.pathname === "/api/health" && request.method === "GET") {
      return json({ ok: true, service: "northstar-training-api", mode: "training-only" });
    }

    if (url.pathname === "/api/enquiries") {
      const origin = request.headers.get("Origin");
      if (!allowedOrigin(origin)) return json({ error: "Origin not allowed." }, 403);
      const cors = { "access-control-allow-origin": origin, "access-control-allow-methods": "POST, OPTIONS", "access-control-allow-headers": "Content-Type", "vary": "Origin" };
      if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
      if (request.method !== "POST") return json({ error: "Method not allowed." }, 405, cors);
      const contentType = request.headers.get("content-type") || "";
      if (!contentType.toLowerCase().includes("application/json")) return json({ error: "Content-Type must be application/json." }, 415, cors);
      const declaredLength = Number(request.headers.get("content-length") || 0);
      if (declaredLength > 12000) return json({ error: "Submission is too large." }, 413, cors);
      let data;
      try { data = await request.json(); } catch { return json({ error: "Invalid request body." }, 400, cors); }
      if (!data || typeof data !== "object" || Array.isArray(data)) return json({ error: "Invalid submission." }, 400, cors);
      if (typeof data.website === "string" && data.website.trim()) return json({ ok: true, message: "Thank you. Your training enquiry was received." }, 200, cors);
      const clean = (value, max) => typeof value === "string" ? value.trim().slice(0, max) : "";
      const name = clean(data.name, 80), email = clean(data.email, 120).toLowerCase(), phone = clean(data.phone, 30);
      const service = clean(data.service, 40), property = clean(data.property, 30), preferredDate = clean(data.date, 10), details = clean(data.details, 1000);
      if (name.length < 2) return json({ error: "Enter a name with at least 2 characters." }, 400, cors);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Enter a valid email address." }, 400, cors);
      if (!ALLOWED_SERVICES.has(service)) return json({ error: "Choose a valid service." }, 400, cors);
      if (!ALLOWED_PROPERTIES.has(property)) return json({ error: "Choose a valid property type." }, 400, cors);
      if (details.length < 10) return json({ error: "Please add at least 10 characters about the sample job." }, 400, cors);
      if (preferredDate && !/^\d{4}-\d{2}-\d{2}$/.test(preferredDate)) return json({ error: "Enter a valid preferred date." }, 400, cors);
      // Count only valid submissions. Store a one-way IP hash, never the raw IP.
      try {
        const clientIp = request.headers.get("CF-Connecting-IP");
        if (!clientIp) return json({ error: "Submission protection is temporarily unavailable. Please try again later." }, 503, cors);
        const ipHash = await hashClientIp(clientIp);
        const now = Math.floor(Date.now() / 1000);
        const rate = await env.DB.prepare(
          "INSERT INTO submission_rate_limits (ip_hash, window_start, request_count) VALUES (?, ?, 1) " +
          "ON CONFLICT(ip_hash) DO UPDATE SET " +
          "request_count = CASE WHEN submission_rate_limits.window_start <= ? THEN 1 ELSE submission_rate_limits.request_count + 1 END, " +
          "window_start = CASE WHEN submission_rate_limits.window_start <= ? THEN excluded.window_start ELSE submission_rate_limits.window_start END " +
          "RETURNING request_count, window_start"
        ).bind(ipHash, now, now - RATE_LIMIT_WINDOW_SECONDS, now - RATE_LIMIT_WINDOW_SECONDS).first();
        if (!rate || rate.request_count > RATE_LIMIT_MAX) {
          const retryAfter = rate ? Math.max(1, RATE_LIMIT_WINDOW_SECONDS - (now - rate.window_start)) : RATE_LIMIT_WINDOW_SECONDS;
          return json({ error: "Too many submissions. Please wait before trying again." }, 429, { ...cors, "retry-after": String(retryAfter) });
        }
        await env.DB.prepare("DELETE FROM submission_rate_limits WHERE window_start < ?").bind(now - 86400).run();
        await env.DB.prepare("INSERT INTO enquiries (name, email, phone, service, property, preferred_date, details) VALUES (?, ?, ?, ?, ?, ?, ?)")
          .bind(name, email, phone, service, property, preferredDate || null, details).run();
        return json({ ok: true, message: "Training enquiry saved successfully." }, 201, cors);
      } catch { return json({ error: "The training enquiry could not be saved. Please try again." }, 500, cors); }
    }
    return env.ASSETS.fetch(request);
  }
};