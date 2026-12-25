const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

function cleanText(value, maxLength) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function isValidDate(value) {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

async function hashIp(ip, secret) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(ip));
  return Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function handleEnquiry(request, env) {
  if (request.method !== "POST") {
    return json({ error: "Method not allowed." }, 405);
  }

  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin) {
    return json({ error: "Request origin not allowed." }, 403);
  }

  if (!(request.headers.get("Content-Type") || "").toLowerCase().includes("application/json")) {
    return json({ error: "Please submit the form using the website." }, 415);
  }

  let rawBody;
  let body;
  try {
    rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > 8192) {
      return json({ error: "The submitted form is too large." }, 413);
    }
    body = JSON.parse(rawBody);
  } catch {
    return json({ error: "Please submit a valid form." }, 400);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return json({ error: "Invalid form submission." }, 400);
  }

  // Quietly accept bot-filled honeypot submissions without storing them.
  if (cleanText(body.website, 200)) {
    return json({ message: "Thank you. Your enquiry has been received." });
  }

  const name = cleanText(body.name, 100);
  const email = cleanText(body.email, 254).toLowerCase();
  const phone = cleanText(body.phone, 32);
  const service = cleanText(body.service, 60);
  const property = cleanText(body.property, 120);
  const preferredDate = cleanText(body.preferredDate, 10);
  const details = cleanText(body.details, 2000);
  const allowedServices = new Set(["Home cleaning", "Office cleaning", "Deep cleaning", "Other"]);

  if (name.length < 2) return json({ error: "Please enter your full name." }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Please enter a valid email address." }, 400);
  if (!allowedServices.has(service)) return json({ error: "Please choose a service." }, 400);
  if (!isValidDate(preferredDate)) return json({ error: "Please choose a valid preferred date." }, 400);
  if (details.length < 10) return json({ error: "Please add a little more detail about the service you need." }, 400);

  if (!env.DB || !env.RATE_LIMIT_SECRET) {
    return json({ error: "The enquiry service is not configured yet. Please try again later." }, 503);
  }

  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const ipHash = await hashIp(ip, env.RATE_LIMIT_SECRET);
  const now = Math.floor(Date.now() / 1000);

  try {
    await env.DB.prepare(
      `INSERT INTO submission_rate_limits (ip_hash, window_start, request_count)
       VALUES (?, ?, 1)
       ON CONFLICT(ip_hash) DO UPDATE SET
         window_start = CASE WHEN ? - window_start >= 3600 THEN ? ELSE window_start END,
         request_count = CASE WHEN ? - window_start >= 3600 THEN 1 ELSE request_count + 1 END`
    ).bind(ipHash, now, now, now, now).run();

    const limit = await env.DB.prepare(
      "SELECT request_count FROM submission_rate_limits WHERE ip_hash = ?"
    ).bind(ipHash).first();

    if (!limit || limit.request_count > 5) {
      return json({ error: "Too many attempts. Please wait before sending another enquiry." }, 429);
    }

    await env.DB.prepare(
      `INSERT INTO enquiries (name, email, phone, service, property, preferred_date, details)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).bind(name, email, phone, service, property, preferredDate || null, details).run();

    return json({ message: "Thank you. Your enquiry has been received." }, 201);
  } catch (error) {
    console.error("Enquiry submission failed:", error);
    return json({ error: "We could not save your enquiry just now. Please try again later." }, 500);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/enquiries") return handleEnquiry(request, env);
    return env.ASSETS.fetch(request);
  }
};
