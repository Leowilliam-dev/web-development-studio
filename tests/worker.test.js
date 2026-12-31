import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker.js";

const allowedOrigin = "https://northstar-functional-practice-web-development-studio.w7543562.workers.dev";
const adminEmail = "w7543562@gmail.com";

function request(path, { method = "GET", headers = {}, body } = {}) {
  return new Request("https://northstar-test.example" + path, {
    method,
    headers,
    ...(body === undefined ? {} : { body })
  });
}

function jsonRequest(body, extraHeaders = {}) {
  return request("/api/enquiries", {
    method: "POST",
    headers: {
      Origin: allowedOrigin,
      "content-type": "application/json",
      "CF-Connecting-IP": "203.0.113.10",
      ...extraHeaders
    },
    body: JSON.stringify(body)
  });
}

function validEnquiry(overrides = {}) {
  return {
    name: "Sample Customer",
    email: "sample@example.test",
    phone: "08000000000",
    service: "Home cleaning",
    property: "House",
    date: "2027-01-15",
    details: "This is a fictional sample enquiry.",
    ...overrides
  };
}

function makeDb({ rate = { request_count: 1, window_start: Math.floor(Date.now() / 1000) }, existing = { status: "new" } } = {}) {
  const calls = [];
  const db = {
    calls,
    prepare(sql) {
      const statement = {
        sql,
        values: [],
        bind(...values) { this.values = values; return this; },
        async first() {
          calls.push({ method: "first", sql, values: this.values });
          if (sql.includes("RETURNING request_count")) return rate;
          if (sql.includes("SELECT status FROM enquiries")) return existing;
          return null;
        },
        async all() {
          calls.push({ method: "all", sql, values: this.values });
          if (sql.includes("sqlite_master") && sql.includes("type = 'index'")) {
            return { results: [{ name: "idx_sample", tbl_name: "sample", sql: "CREATE INDEX idx_sample ON sample(id)" }] };
          }
          if (sql.includes("sqlite_master") && sql.includes("type = 'trigger'")) return { results: [] };
          if (sql.includes("FROM enquiries")) return { results: [{ id: 7, name: "Sample Customer", status: "new" }] };
          if (sql.includes("FROM enquiry_audit_log")) return { results: [{ id: 1, enquiry_id: 7, new_status: "contacted" }] };
          return { results: [] };
        },
        async run() {
          calls.push({ method: "run", sql, values: this.values });
          return { success: true };
        }
      };
      return statement;
    },
    async batch(statements) {
      calls.push({ method: "batch", statements: statements.map(s => ({ sql: s.sql, values: s.values })) });
      return [];
    }
  };
  return db;
}

test("health endpoint returns the training service status", async () => {
  const response = await worker.fetch(request("/api/health"), {});
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    ok: true,
    service: "northstar-training-api",
    mode: "training-only"
  });
});

test("unknown routes fall through to the asset binding", async () => {
  const marker = new Response("asset response", { status: 200 });
  const response = await worker.fetch(request("/not-an-api-route"), {
    ASSETS: { fetch: async () => marker }
  });
  assert.equal(await response.text(), "asset response");
});

test("enquiry endpoint rejects requests without an allowed origin", async () => {
  const response = await worker.fetch(request("/api/enquiries", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({})
  }), {});
  assert.equal(response.status, 403);
  assert.match((await response.json()).error, /Origin not allowed/);
});

test("enquiry endpoint answers preflight for the allowed origin", async () => {
  const response = await worker.fetch(request("/api/enquiries", {
    method: "OPTIONS",
    headers: { Origin: allowedOrigin }
  }), {});
  assert.equal(response.status, 204);
  assert.equal(response.headers.get("access-control-allow-origin"), allowedOrigin);
  assert.match(response.headers.get("access-control-allow-methods"), /POST/);
});

test("enquiry endpoint rejects methods other than POST and OPTIONS", async () => {
  const response = await worker.fetch(request("/api/enquiries", {
    method: "GET",
    headers: { Origin: allowedOrigin }
  }), {});
  assert.equal(response.status, 405);
});

test("enquiry endpoint requires JSON content type", async () => {
  const response = await worker.fetch(request("/api/enquiries", {
    method: "POST",
    headers: { Origin: allowedOrigin, "content-type": "text/plain" },
    body: "not json"
  }), {});
  assert.equal(response.status, 415);
});

test("enquiry endpoint rejects malformed JSON", async () => {
  const response = await worker.fetch(request("/api/enquiries", {
    method: "POST",
    headers: { Origin: allowedOrigin, "content-type": "application/json" },
    body: "{"
  }), {});
  assert.equal(response.status, 400);
});

test("enquiry endpoint rejects invalid submission fields before database access", async () => {
  const db = makeDb();
  const response = await worker.fetch(jsonRequest(validEnquiry({ name: "A" })), { DB: db });
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /at least 2 characters/);
  assert.equal(db.calls.length, 0);
});

test("honeypot submissions receive a neutral success without database access", async () => {
  const db = makeDb();
  const response = await worker.fetch(jsonRequest({ website: "bot-filled-this" }), { DB: db });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).ok, true);
  assert.equal(db.calls.length, 0);
});

test("valid enquiry is rate-checked and inserted into the practice database", async () => {
  const db = makeDb();
  const response = await worker.fetch(jsonRequest(validEnquiry()), { DB: db });
  assert.equal(response.status, 201);
  assert.equal((await response.json()).ok, true);
  const insert = db.calls.find(call => call.method === "run" && call.sql.includes("INSERT INTO enquiries"));
  assert.ok(insert, "expected an enquiry INSERT statement");
  assert.deepEqual(insert.values, [
    "Sample Customer", "sample@example.test", "08000000000",
    "Home cleaning", "House", "2027-01-15",
    "This is a fictional sample enquiry."
  ]);
});

test("rate-limited enquiry returns HTTP 429 and Retry-After", async () => {
  const db = makeDb({
    rate: { request_count: 6, window_start: Math.floor(Date.now() / 1000) }
  });
  const response = await worker.fetch(jsonRequest(validEnquiry()), { DB: db });
  assert.equal(response.status, 429);
  assert.ok(Number(response.headers.get("retry-after")) >= 1);
  assert.equal(db.calls.some(call => call.sql?.includes("INSERT INTO enquiries")), false);
});

test("all admin API endpoints reject requests without the administrator identity", async () => {
  const db = makeDb();
  const cases = [
    ["/admin/api/enquiries", "GET"],
    ["/admin/api/audit-log", "GET"],
    ["/admin/api/enquiries/7", "PATCH", { status: "contacted" }],
    ["/admin/api/backup", "POST"]
  ];
  for (const [path, method, body] of cases) {
    const response = await worker.fetch(request(path, {
      method,
      headers: { "content-type": "application/json" },
      ...(body === undefined ? {} : { body: JSON.stringify(body) })
    }), { DB: db });
    assert.equal(response.status, 403, `${method} ${path} must reject missing admin identity`);
    assert.match((await response.json()).error, /Administrator access required/i);
  }
  assert.equal(db.calls.length, 0, "unauthorized requests must not reach the database");
});

test("all admin API endpoints reject a different authenticated identity", async () => {
  const db = makeDb();
  for (const [path, method, body] of [
    ["/admin/api/enquiries", "GET"],
    ["/admin/api/audit-log", "GET"],
    ["/admin/api/enquiries/7", "PATCH", { status: "contacted" }],
    ["/admin/api/backup", "POST"]
  ]) {
    const response = await worker.fetch(request(path, {
      method,
      headers: {
        "content-type": "application/json",
        "Cf-Access-Authenticated-User-Email": "not-the-admin@example.test"
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) })
    }), { DB: db });
    assert.equal(response.status, 403, `${method} ${path} must reject a different identity`);
  }
  assert.equal(db.calls.length, 0, "unauthorized requests must not reach the database");
});

test("admin enquiries endpoint returns the database results", async () => {
  const db = makeDb();
  const response = await worker.fetch(request("/admin/api/enquiries", {
    headers: { "Cf-Access-Authenticated-User-Email": adminEmail }
  }), { DB: db });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.ok, true);
  assert.equal(body.enquiries[0].id, 7);
});

test("admin audit-log endpoint returns audit events", async () => {
  const db = makeDb();
  const response = await worker.fetch(request("/admin/api/audit-log", {
    headers: { "Cf-Access-Authenticated-User-Email": adminEmail }
  }), { DB: db });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.ok, true);
  assert.equal(body.events[0].enquiry_id, 7);
});

test("admin status update validates status values", async () => {
  const response = await worker.fetch(request("/admin/api/enquiries/7", {
    method: "PATCH",
    headers: {
      "content-type": "application/json",
      "Cf-Access-Authenticated-User-Email": adminEmail
    },
    body: JSON.stringify({ status: "invalid" })
  }), {});
  assert.equal(response.status, 400);
});

test("admin status update writes the status and audit record together", async () => {
  const db = makeDb({ existing: { status: "new" } });
  const response = await worker.fetch(request("/admin/api/enquiries/7", {
    method: "PATCH",
    headers: {
      "content-type": "application/json",
      "Cf-Access-Authenticated-User-Email": adminEmail
    },
    body: JSON.stringify({ status: "contacted" })
  }), { DB: db });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).ok, true);
  const batch = db.calls.find(call => call.method === "batch");
  assert.equal(batch.statements.length, 2);
  assert.match(batch.statements[0].sql, /UPDATE enquiries SET status/);
  assert.match(batch.statements[1].sql, /INSERT INTO enquiry_audit_log/);
  assert.deepEqual(batch.statements[0].values, ["contacted", 7]);
  assert.deepEqual(batch.statements[1].values, [7, "new", "contacted", adminEmail]);
});

test("admin status update reports missing enquiries", async () => {
  const db = makeDb({ existing: null });
  const response = await worker.fetch(request("/admin/api/enquiries/999", {
    method: "PATCH",
    headers: {
      "content-type": "application/json",
      "Cf-Access-Authenticated-User-Email": adminEmail
    },
    body: JSON.stringify({ status: "closed" })
  }), { DB: db });
  assert.equal(response.status, 404);
});

test("manual backup rejects requests without the authorised admin identity", async () => {
  const response = await worker.fetch(request("/admin/api/backup", { method: "POST" }), {});
  assert.equal(response.status, 403);
});

test("manual backup writes a JSON backup to the configured bucket for the authorised admin", async () => {
  const db = {
    prepare(sql) {
      return {
        bind() { return this; },
        async first() { return { sql: "CREATE TABLE sample (id INTEGER)" }; },
        async all() {
          if (sql.includes("sqlite_master") && sql.includes("type = 'index'")) {
            return { results: [{ name: "idx_sample", tbl_name: "sample", sql: "CREATE INDEX idx_sample ON sample(id)" }] };
          }
          if (sql.includes("sqlite_master") && sql.includes("type = 'trigger'")) return { results: [] };
          return { results: [{ id: 1 }] };
        }
      };
    }
  };
  const uploads = [];
  const backups = {
    async put(key, value, options) { uploads.push({ key, value, options }); },
    async get(key) {
      const item = uploads.find(upload => upload.key === key);
      return item ? { text: async () => item.value } : null;
    }
  };
  const response = await worker.fetch(request("/admin/api/backup", {
    method: "POST",
    headers: { "Cf-Access-Authenticated-User-Email": adminEmail }
  }), { DB: db, BACKUPS: backups });
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.ok, true);
  assert.equal(uploads.length, 1);
  const backup = JSON.parse(uploads[0].value);
  assert.equal(backup.format, "northstar-d1-json-backup-v2");
  assert.equal(Object.keys(backup.tables).length, 3);
  assert.equal(backup.indexes.length, 1);
  assert.deepEqual(backup.triggers, []);
  assert.equal(uploads[0].options.customMetadata.format, "northstar-d1-json-backup-v2");
  assert.equal(result.backup.index_count, 1);
});
