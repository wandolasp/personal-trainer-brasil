import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import ts from "typescript";
import fs from "node:fs";

const require = createRequire(import.meta.url);
const source = fs.readFileSync(new URL("../src/lib/directory-search.ts", import.meta.url), "utf8");
const compiled = ts.transpile(source, { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 });
const module = { exports: {} };
new Function("require", "module", "exports", compiled)(require, module, module.exports);
const { searchDirectory } = module.exports;

const trainers = [
  { slug: "ana", name: "Ana Lima", city: "São Paulo", neighborhood: "Pinheiros", specialty: "Corrida", goals: ["Corrida", "Iniciantes"], format: "Presencial e online", priceAmount: 120, cref: "Verificado" },
  { slug: "bia", name: "Bia Souza", city: "São Paulo", neighborhood: "Moema", specialty: "Funcional", goals: ["Funcional"], format: "Online", priceAmount: 80, cref: "Informado" },
  { slug: "caio", name: "Caio Reis", city: "Campinas", neighborhood: "Centro", specialty: "Corrida", goals: ["Corrida"], format: "Presencial", priceAmount: 150, cref: "Verificado" },
];

test("busca por cidade e bairro ignora acentos e maiúsculas", () => {
  const result = searchDirectory(trainers, { city: "sao paulo", neighborhood: "pinheiros" });
  assert.equal(result.total, 1);
  assert.equal(result.trainers[0].slug, "ana");
});

test("combina objetivo, formato, preço e verificação", () => {
  const result = searchDirectory(trainers, { goal: "corrida", format: "presencial", minPrice: "100", maxPrice: "130", verified: "1" });
  assert.equal(result.total, 1);
  assert.equal(result.trainers[0].slug, "ana");
});

test("ordena por menor preço", () => {
  const result = searchDirectory(trainers, { sort: "price-asc" });
  assert.deepEqual(result.trainers.map((trainer) => trainer.slug), ["bia", "ana", "caio"]);
});

test("paginação mantém total e limita a página", () => {
  const result = searchDirectory(trainers, { page: "99" }, 2);
  assert.equal(result.total, 3);
  assert.equal(result.totalPages, 2);
  assert.equal(result.page, 2);
  assert.equal(result.trainers.length, 1);
});
