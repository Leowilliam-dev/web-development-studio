import assert from "node:assert/strict";

const base = "https://northstar-integration-e2e-20261229.w7543562.workers.dev";
const origin = "https://northstar-functional-practice-web-development-studio.w7543562.workers.dev";
const email = `e2e-${Date.now()}@example.test`;
const clientId = process.env.CF_ACCESS_CLIENT_ID;
const clientSecret = process.env.CF_ACCESS_CLIENT_SECRET;

assert.ok(clientId, "CF_ACCESS_CLIENT_ID GitHub Actions secret is missing");
assert.ok(clientSecret, "CF_ACCESS_CLIENT_SECRET GitHub Actions secret is missing");

async function call(path, { method = "GET", body, authenticate = true } = {}) {
  const headers = { Origin: origin };
  if (authenticate) {
    headers["CF-Access-Client-Id"] = clientId;
    headers["CF-Access-Client-Secret"] = clientSecret;
  }
  if (body !== undefined) headers["content-type"] = "application/json";
  const response = await fetch(base + path, {
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) })
  });
  const raw = await response.text();
  let data;
  try { data = raw ? JSON.parse(raw) : null; } catch { data = raw; }
  return { response, data };
}

// Confirm Cloudflare Access blocks requests without the GitHub service token.
const blocked = await call("/api/health", { authenticate: false });
assert.equal(blocked.response.status, 403, `request without service token should be blocked, got ${blocked.response.status}`);

const health = await call("/api/health");
assert.equal(health.response.status, 200, `authenticated health request returned ${health.response.status}: ${String(health.data).slice(0, 500)}`);
assert.equal(health.data.mode, "training-only");

const created = await call("/api/enquiries", {
  method: "POST",
  body: {
    name: "E2E Integration Test",
    email,
    phone: "08000000000",
    service: "Home cleaning",
    property: "House",
    date: "2027-01-15",
    details: "Synthetic end-to-end integration test."
  }
});
assert.equal(created.response.status, 201, `enquiry insert failed: ${JSON.stringify(created.data)}`);
assert.equal(created.data.ok, true);

// A service token satisfies the integration Access policy but must not grant administrator access.
for (const [label, path, options] of [
  ["admin enquiry list", "/admin/api/enquiries", {}],
  ["admin audit log", "/admin/api/audit-log", {}],
  ["admin status update", "/admin/api/enquiries/1", { method: "PATCH", body: { status: "contacted" } }],
  ["admin backup", "/admin/api/backup", { method: "POST" }]
]) {
  const result = await call(path, options);
  assert.equal(result.response.status, 403, `service token must not access ${label}: ${JSON.stringify(result.data)}`);
  assert.match(result.data.error, /Administrator access required/i);
}

const backup = await call("/admin/api/backup", { method: "POST" });
assert.equal(backup.response.status, 403, `service token must not grant admin access: ${JSON.stringify(backup.data)}`);
assert.match(backup.data.error, /Administrator access required/i);

console.log(JSON.stringify({
  ok: true,
  worker: "northstar-integration-e2e-20261229",
  tests: [
    "Cloudflare Access blocks requests without service token",
    "service token authenticates health endpoint",
    "authenticated request inserts a synthetic D1 enquiry",
    "service token cannot access admin enquiry list, audit log, status update, or backup"
  ],
  synthetic_email: email
}, null, 2));
