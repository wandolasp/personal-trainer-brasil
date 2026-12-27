import test from "node:test";
import assert from "node:assert/strict";

const baseUrl = process.env.TEST_BASE_URL || "http://localhost:3000";

test("homepage responde com sucesso", async () => {
  const response = await fetch(`${baseUrl}/`);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /Seu próximo treino começa/);
});

test("busca avançada aceita filtros pela URL", async () => {
  const response = await fetch(`${baseUrl}/busca?city=S%C3%A3o%20Paulo&goal=Corrida&sort=price-asc`);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /Encontre um personal trainer/);
  assert.match(html, /Corrida/);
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

test("fila de importação do piloto exige sessão administrativa", async () => {
  const response = await fetch(`${baseUrl}/api/admin/importacoes`);
  assert.equal(response.status, 401);
});

test("importação do piloto não aceita gravação sem autenticação", async () => {
  const response = await fetch(`${baseUrl}/api/admin/importacoes`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ source: "authorized_csv", sourceName: "teste", authorizedSource: true, records: [] }) });
  assert.equal(response.status, 401);
});

test("solicitação de contato sem dados é rejeitada", async () => {
  const response = await fetch(`${baseUrl}/api/contatos`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) });
  assert.equal(response.status, 400);
});

test("solicitação para perfil inexistente é rejeitada", async () => {
  const response = await fetch(`${baseUrl}/api/contatos`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug: "perfil-inexistente", name: "Pessoa Teste", email: "pessoa@example.test", phone: "11999999999", message: "Quero saber mais sobre atendimento e disponibilidade.", consent: true }) });
  assert.equal(response.status, 404);
});

test("página de especialidade responde com conteúdo", async () => {
  const response = await fetch(`${baseUrl}/especialidades/emagrecimento`);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /Personal trainer para emagrecimento/);
});

test("página de bairro responde com conteúdo", async () => {
  const response = await fetch(`${baseUrl}/personal-trainer/sao-paulo-sp/tatuape`);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /Personal trainer em Tatuapé/);
});

test("sitemap lista cidades e perfis", async () => {
  const response = await fetch(`${baseUrl}/sitemap.xml`);
  assert.equal(response.status, 200);
  const xml = await response.text();
  assert.match(xml, /personal-trainer\/sao-paulo-sp/);
  assert.match(xml, /profissional\/mariana-alves/);
});

test("bairros sem profissionais não entram no sitemap", async () => {
  const response = await fetch(`${baseUrl}/sitemap.xml`);
  const xml = await response.text();
  assert.ok(!xml.includes("/personal-trainer/sao-paulo-sp/moema"));
});
