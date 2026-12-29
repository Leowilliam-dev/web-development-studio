import assert from "node:assert/strict";

const base = "https://northstar-integration-e2e-20261229.w7543562.workers.dev";
const origin = "https://northstar-functional-practice-web-development-studio.w7543562.workers.dev";
const email = `e2e-${Date.now()}@example.test`;
const adminEmail = "w7543562@gmail.com";

async function call(path, { method = "GET", body, admin = false } = {}) {
  const headers = { Origin: origin };
  if (body !== undefined) headers["content-type"] = "application/json";
  if (admin) headers["Cf-Access-Authenticated-User-Email"] = adminEmail;
  const response = await fetch(base + path, {
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) })
  });
  const text = await response.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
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

const listed = await call("/admin/api/enquiries");
assert.equal(listed.response.status, 200, "admin enquiry list should return 200");
const enquiry = listed.data.enquiries.find(item => item.email === email);
assert.ok(enquiry, "new enquiry should be visible through the real admin list endpoint");

const updated = await call(`/admin/api/enquiries/${enquiry.id}`, {
  method: "PATCH",
  body: { status: "contacted" },
  admin: true
});
assert.equal(updated.response.status, 200, `status update failed: ${JSON.stringify(updated.data)}`);

const audit = await call("/admin/api/audit-log");
assert.equal(audit.response.status, 200, "audit log should return 200");
assert.ok(audit.data.events.some(event =>
  event.enquiry_id === enquiry.id &&
  event.old_status === "new" &&
  event.new_status === "contacted"
), "status update should create an audit event");

const backup = await call("/admin/api/backup", { method: "POST", admin: true });
assert.equal(backup.response.status, 200, `backup failed: ${JSON.stringify(backup.data)}`);
assert.equal(backup.data.ok, true);
assert.equal(backup.data.backup.table_count, 3);
assert.ok(backup.data.backup.key.startsWith("daily/"));

console.log(JSON.stringify({
  ok: true,
  worker: "northstar-integration-e2e-20261229",
  tests: [
    "health endpoint",
    "real D1 enquiry insert",
    "real D1 enquiry list",
    "real D1 status update",
    "real D1 audit-log write/read",
    "real R2 backup write"
  ],
  synthetic_enquiry_id: enquiry.id,
  synthetic_email: email,
  backup_key: backup.data.backup.key
}, null, 2));
