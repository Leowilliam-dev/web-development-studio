import assert from "node:assert/strict";

const base = "https://northstar-integration-e2e-20261229.w7543562.workers.dev";
const origin = "https://northstar-functional-practice-web-development-studio.w7543562.workers.dev";
const email = `e2e-${Date.now()}@example.test`;

async function call(path, { method = "GET", body } = {}) {
  const headers = { Origin: origin };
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

const health = await call("/api/health");
assert.equal(health.response.status, 200, `health endpoint returned ${health.response.status}: ${String(health.data).slice(0, 500)}`);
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

// Direct Worker requests do not pass through the hostname's Cloudflare Access policy.
// Verify the backup handler rejects requests without a trusted Access identity.
const backup = await call("/admin/api/backup", { method: "POST" });
assert.equal(backup.response.status, 403, `unauthenticated backup should be rejected: ${JSON.stringify(backup.data)}`);
assert.match(backup.data.error, /Administrator access required/i);

console.log(JSON.stringify({
  ok: true,
  worker: "northstar-integration-e2e-20261229",
  tests: [
    "health endpoint",
    "real D1 enquiry insert",
    "manual backup rejects missing admin identity"
  ],
  synthetic_email: email
}, null, 2));
