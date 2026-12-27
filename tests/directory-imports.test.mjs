import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import ts from "typescript";
import fs from "node:fs";

const require = createRequire(import.meta.url);
const source = fs.readFileSync(new URL("../src/lib/directory-imports.ts", import.meta.url), "utf8");
const compiled = ts.transpile(source, { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 });
const module = { exports: {} };
new Function("require", "module", "exports", compiled)(require, module, module.exports);
const { parseDirectoryCsv, validateImportedRecord, pilotLocation, canPublishImportedRecord } = module.exports;

const baseRecord = { sourceRecordId: "places-1", name: "Profissional de Teste", city: "São Paulo", state: "SP", neighborhood: "Belém", phone: "+55 (11) 99999-0000", website: "https://example.test", sourceUrl: "https://maps.example.test/place/1" };

test("a localidade de referência continua disponível", () => {
  assert.deepEqual(pilotLocation, { city: "São Paulo", state: "SP", neighborhood: "Belém" });
});

test("CSV parseia cabeçalho e valores com aspas e vírgula", () => {
  const records = parseDirectoryCsv('source_record_id,name,city,state,neighborhood,phone,website,source_url\n"ref-1","Profissional, Teste",São Paulo,SP,Belém,,https://example.test,https://source.test/item');
  assert.equal(records[0].name, "Profissional, Teste");
  assert.equal(records[0].sourceRecordId, "ref-1");
  assert.equal(records[0].city, "São Paulo");
});

test("CSV exige identificador, nome, cidade, estado e bairro", () => {
  assert.throws(() => parseDirectoryCsv("name,city,state,neighborhood\nNome,São Paulo,SP,Belém"), /source_record_id/);
});

test("CSV rejeita campo com aspas sem fechamento", () => {
  assert.throws(() => parseDirectoryCsv('source_record_id,name,city,state,neighborhood\n"id-1,Nome,São Paulo,SP,Belém'), /aspa sem fechamento/);
});

test("registro do bairro piloto é válido e normaliza telefone", () => {
  const result = validateImportedRecord(baseRecord);
  assert.equal(result.value.neighborhood, "Belém");
  assert.equal(result.value.phone, "+55 (11) 99999-0000");
});

test("outro bairro e outra cidade são aceitos com localidade explícita", () => {
  const result = validateImportedRecord({ ...baseRecord, city: "Rio de Janeiro", state: "RJ", neighborhood: "Copacabana" });
  assert.equal(result.value.city, "Rio de Janeiro");
  assert.equal(result.value.neighborhood, "Copacabana");
});

test("URLs externas precisam usar HTTPS", () => {
  const result = validateImportedRecord({ ...baseRecord, website: "http://example.test" });
  assert.match(result.error, /HTTPS/);
});

test("registro malformado não derruba a validação", () => {
  assert.match(validateImportedRecord({ name: 42 }).error, /source_record_id/);
});

test("publicação exige apenas confirmação administrativa explícita", () => {
  assert.equal(canPublishImportedRecord({ publicationConfirmed: false }), false);
  assert.equal(canPublishImportedRecord({ publicationConfirmed: true }), true);
});

test("foto exige HTTPS e autorização", () => {
  assert.match(validateImportedRecord({ ...baseRecord, photoUrl: "https://cdn.example.test/photo.jpg", photoAuthorized: true }).value.photoUrl, /https/);
  assert.match(validateImportedRecord({ ...baseRecord, photoUrl: "https://cdn.example.test/photo.jpg" }).error, /autorização/);
});
