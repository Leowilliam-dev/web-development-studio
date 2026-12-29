import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker.js";

const allowedOrigin = "https://northstar-functional-practice-web-development-studio.w7543562.workers.dev";

function request(path, { method = "GET", headers = {}, body } = {}) {
  return new Request("https://northstar-test.example" + path, {
    method,
    headers,
    ...(body === undefined ? {} : { body })
  });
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
  const response = await worker.fetch(request("/api/enquiries", {
    method: "POST",
    headers: {
      Origin: allowedOrigin,
      "content-type": "application/json"
    },
    body: JSON.stringify({
      name: "A",
      email: "invalid",
      service: "Unknown",
      property: "Unknown",
      details: "short"
    })
  }), {});
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /at least 2 characters/);
});

test("honeypot submissions receive a neutral success without database access", async () => {
  const response = await worker.fetch(request("/api/enquiries", {
    method: "POST",
    headers: {
      Origin: allowedOrigin,
      "content-type": "application/json"
    },
    body: JSON.stringify({ website: "bot-filled-this" })
  }), {});
  assert.equal(response.status, 200);
  assert.equal((await response.json()).ok, true);
});
