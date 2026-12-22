const ALLOWED_SERVICES = new Set([
  "Home cleaning",
  "Office cleaning",
  "Detailed cleaning",
  "Not sure yet"
]);
const ALLOWED_PROPERTIES = new Set(["", "House", "Apartment", "Office", "Other"]);
const PREVIEW_HOST = "northstar-functional-practice-web-development-studio.w7543562.workers.dev";

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers }
  });
}

function allowedOrigin(origin) {
  if (!origin) return false;
  try {
    const url = new URL(origin);
    return url.protocol === "https:" && (
      url.hostname === PREVIEW_HOST ||
      /^[a-f0-9]{8}-web-development-studio\.w7543562\.workers\.dev$/.test(url.hostname)
    );
  } catch {
    return false;
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health" && request.method === "GET") {
      return json({ ok: true, service: "northstar-training-api", mode: "training-only" });
    }

    if (url.pathname === "/api/enquiries") {
      const origin = request.headers.get("Origin");
      if (!allowedOrigin(origin)) return json({ error: "Origin not allowed." }, 403);

      const cors = {
        "access-control-allow-origin": origin,
        "access-control-allow-methods": "POST, OPTIONS",
        "access-control-allow-headers": "Content-Type",
        "vary": "Origin"
      };

      if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
      if (request.method !== "POST") return json({ error: "Method not allowed." }, 405, cors);

      const contentType = request.headers.get("content-type") || "";
      if (!contentType.toLowerCase().includes("application/json")) {
        return json({ error: "Content-Type must be application/json." }, 415, cors);
      }

      const declaredLength = Number(request.headers.get("content-length") || 0);
      if (declaredLength > 12000) return json({ error: "Submission is too large." }, 413, cors);

      let data;
      try {
        data = await request.json();
      } catch {
        return json({ error: "Invalid request body." }, 400, cors);
      }

      if (!data || typeof data !== "object" || Array.isArray(data)) {
        return json({ error: "Invalid submission." }, 400, cors);
      }

      // Honeypot: automated form fillers should leave this field empty.
      if (typeof data.website === "string" && data.website.trim()) {
        return json({ ok: true, message: "Thank you. Your training enquiry was received." }, 200, cors);
      }

      const clean = (value, max) => typeof value === "string" ? value.trim().slice(0, max) : "";
      const name = clean(data.name, 80);
      const email = clean(data.email, 120).toLowerCase();
      const phone = clean(data.phone, 30);
      const service = clean(data.service, 40);
      const property = clean(data.property, 30);
      const preferredDate = clean(data.date, 10);
      const details = clean(data.details, 1000);

      if (name.length < 2) return json({ error: "Enter a name with at least 2 characters." }, 400, cors);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Enter a valid email address." }, 400, cors);
      if (!ALLOWED_SERVICES.has(service)) return json({ error: "Choose a valid service." }, 400, cors);
      if (!ALLOWED_PROPERTIES.has(property)) return json({ error: "Choose a valid property type." }, 400, cors);
      if (details.length < 10) return json({ error: "Please add at least 10 characters about the sample job." }, 400, cors);
      if (preferredDate && !/^\d{4}-\d{2}-\d{2}$/.test(preferredDate)) {
        return json({ error: "Enter a valid preferred date." }, 400, cors);
      }

      try {
        await env.DB.prepare(
          "INSERT INTO enquiries (name, email, phone, service, property, preferred_date, details) VALUES (?, ?, ?, ?, ?, ?, ?)"
        ).bind(name, email, phone, service, property, preferredDate || null, details).run();
        return json({ ok: true, message: "Training enquiry saved successfully." }, 201, cors);
      } catch (error) {
        return json({ error: "The training enquiry could not be saved. Please try again." }, 500, cors);
      }
    }

    return env.ASSETS.fetch(request);
  }
};
