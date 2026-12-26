import test from "node:test";
import assert from "node:assert/strict";

const baseUrl = process.env.TEST_BASE_URL || "http://localhost:3000";

test("health check responde com banco saudável", async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  assert.equal(response.status, 200);
  assert.deepEqual((await response.json()).status, "ok");
});

test("health check não expõe segredos", async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  const body = await response.text();
  assert.doesNotMatch(body, /ADMIN_TOKEN|sqlite|password|secret/i);
});

test("login administrativo limita tentativas repetidas", async () => {
  const responses = [];
  for (let index = 0; index < 7; index += 1) {
    responses.push(await fetch(`${baseUrl}/api/admin/auth`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: "wrong-token" }) }));
  }
  assert.equal(responses.at(-1).status, 429);
});
