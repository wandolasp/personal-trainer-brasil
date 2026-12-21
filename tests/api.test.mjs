import test from "node:test";
import assert from "node:assert/strict";

const baseUrl = process.env.TEST_BASE_URL || "http://localhost:3000";

test("homepage responde com sucesso", async () => {
  const response = await fetch(`${baseUrl}/`);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /Seu próximo treino começa/);
});

test("robots aponta para o sitemap", async () => {
  const response = await fetch(`${baseUrl}/robots.txt`);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /sitemap\.xml/);
});

test("cadastro sem dados é rejeitado", async () => {
  const response = await fetch(`${baseUrl}/api/cadastros`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) });
  assert.equal(response.status, 400);
});

test("leitura pública dos cadastros exige sessão", async () => {
  const response = await fetch(`${baseUrl}/api/cadastros`);
  assert.equal(response.status, 401);
});
