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

const baseRecord = { sourceRecordId: "places-1", name: "Profissional de Teste", neighborhood: "Belém", phone: "+55 (11) 99999-0000", website: "https://example.test", sourceUrl: "https://maps.example.test/place/1" };

test("escopo do piloto é Belém, São Paulo/SP", () => {
  assert.deepEqual(pilotLocation, { city: "São Paulo", state: "SP", neighborhood: "Belém" });
});

test("CSV parseia cabeçalho e valores com aspas e vírgula", () => {
  const records = parseDirectoryCsv('source_record_id,name,neighborhood,phone,website,source_url\n"ref-1","Profissional, Teste",Belém,,https://example.test,https://source.test/item');
  assert.equal(records[0].name, "Profissional, Teste");
  assert.equal(records[0].sourceRecordId, "ref-1");
});

test("CSV exige identificador, nome e bairro", () => {
  assert.throws(() => parseDirectoryCsv("name,neighborhood\nNome,Belém"), /source_record_id/);
});

test("CSV rejeita campo com aspas sem fechamento", () => {
  assert.throws(() => parseDirectoryCsv('source_record_id,name,neighborhood\n"id-1,Nome,Belém'), /aspa sem fechamento/);
});

test("registro do bairro piloto é válido e normaliza telefone", () => {
  const result = validateImportedRecord(baseRecord);
  assert.equal(result.value.neighborhood, "Belém");
  assert.equal(result.value.phone, "+55 (11) 99999-0000");
});

test("registro de outro bairro é rejeitado", () => {
  const result = validateImportedRecord({ ...baseRecord, neighborhood: "Tatuapé" });
  assert.match(result.error, /bairro Belém/);
});

test("URLs externas precisam usar HTTPS", () => {
  const result = validateImportedRecord({ ...baseRecord, website: "http://example.test" });
  assert.match(result.error, /HTTPS/);
});

test("registro malformado não derruba a validação", () => {
  assert.match(validateImportedRecord({ name: 42 }).error, /source_record_id/);
});

test("publicação exige CREF ativo e identidade correspondente", () => {
  assert.equal(canPublishImportedRecord({ crefStatus: "not_checked", identityMatchStatus: "matched" }), false);
  assert.equal(canPublishImportedRecord({ crefStatus: "inactive", identityMatchStatus: "matched" }), false);
  assert.equal(canPublishImportedRecord({ crefStatus: "active", identityMatchStatus: "uncertain" }), false);
  assert.equal(canPublishImportedRecord({ crefStatus: "active", identityMatchStatus: "matched" }), true);
});
