import { NextResponse } from "next/server";
import { isAdmin, isSameOrigin } from "@/lib/admin";
import { getDatabase } from "@/lib/database";
import { publishImportedProfile } from "@/lib/directory";
import { importSources, parseDirectoryCsv, pilotLocation, validateImportedRecord, type ImportSource, type ImportedDirectoryInput } from "@/lib/directory-imports";

export const runtime = "nodejs";
const crefStatuses = ["not_checked", "active", "inactive", "uncertain"] as const;
const identityStatuses = ["not_checked", "matched", "uncertain", "not_matched"] as const;
const claimStatuses = ["unclaimed", "claim_pending", "claimed"] as const;
const publicationStatuses = ["unpublished", "published", "suspended"] as const;

type ImportRecord = ImportedDirectoryInput & { crefNumber?: string };

function clean(value: unknown, maxLength = 500) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, maxLength) : "";
}

async function readJson(request: Request) {
  const maximumBytes = 1_100_000;
  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (declaredLength > maximumBytes) return { error: "A importação excede o limite de 1 MB." } as const;
  if (!request.body) return { error: "Envie um JSON válido." } as const;
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    totalBytes += value.byteLength;
    if (totalBytes > maximumBytes) {
      await reader.cancel();
      return { error: "A importação excede o limite de 1 MB." } as const;
    }
    chunks.push(value);
  }
  try {
    const bytes = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    const body: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (!body || typeof body !== "object" || Array.isArray(body)) return { error: "Envie um objeto JSON válido." } as const;
    return { body: body as Record<string, unknown> } as const;
  } catch {
    return { error: "Envie um JSON válido." } as const;
  }
}

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  const database = getDatabase();
  try {
    const records = database.prepare(`
      SELECT r.id, r.batch_id, r.source, r.source_record_id, r.source_name, r.source_url,
        r.name, r.city, r.state, r.neighborhood, r.phone, r.website, r.cref_number,
        r.cref_status, r.cref_checked_at, r.cref_source_url, r.identity_match_status,
        r.claim_status, r.photo_url, r.photo_authorized, r.publication_status, r.published_at, r.notes, r.created_at, r.updated_at, b.source_name AS batch_source_name,
        (SELECT COUNT(*) FROM verification_evidence e WHERE e.import_record_id = r.id) AS evidence_count
      FROM directory_import_records r
      JOIN directory_import_batches b ON b.id = r.batch_id
      ORDER BY r.id DESC LIMIT 1000
    `).all();
    const totals = database.prepare(`
      SELECT COUNT(*) AS total,
        COALESCE(SUM(CASE WHEN cref_status = 'active' THEN 1 ELSE 0 END), 0) AS cref_active,
        COALESCE(SUM(CASE WHEN identity_match_status = 'uncertain' THEN 1 ELSE 0 END), 0) AS uncertain,
        COALESCE(SUM(CASE WHEN claim_status = 'claimed' THEN 1 ELSE 0 END), 0) AS claimed
      FROM directory_import_records
    `).get();
    return NextResponse.json({ records, totals });
  } finally {
    database.close();
  }
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Origem não autorizada." }, { status: 403 });
  const parsed = await readJson(request);
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const body = parsed.body;
  if (body.authorizedSource !== true) return NextResponse.json({ error: "Confirme que a fonte e o uso dos dados estão autorizados." }, { status: 400 });
  const source = clean(body.source, 40) as ImportSource;
  const sourceName = clean(body.sourceName, 120);
  if (!(importSources as readonly string[]).includes(source) || !sourceName) return NextResponse.json({ error: "Informe uma fonte permitida e seu nome." }, { status: 400 });

  let records: ImportRecord[];
  try {
    if (typeof body.csv === "string") records = parseDirectoryCsv(body.csv);
    else if (Array.isArray(body.records)) records = body.records as ImportRecord[];
    else return NextResponse.json({ error: "Envie um CSV ou uma lista de registros." }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "CSV inválido." }, { status: 400 });
  }
  if (!records.length || records.length > 500) return NextResponse.json({ error: "A importação precisa ter de 1 a 500 registros." }, { status: 400 });

  if (records.some((record) => !record || typeof record !== "object" || Array.isArray(record))) return NextResponse.json({ error: "Cada registro precisa ser um objeto válido." }, { status: 400 });
  const validated = records.map(validateImportedRecord);
  const invalid = validated.find((entry) => "error" in entry);
  if (invalid && "error" in invalid) return NextResponse.json({ error: invalid.error }, { status: 400 });

  const database = getDatabase();
  try {
    const now = new Date().toISOString();
    const result = database.transaction(() => {
      const batch = database.prepare(`
        INSERT INTO directory_import_batches (source, source_name, pilot_city, pilot_state, pilot_neighborhood, authorized_at, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(source, sourceName, "multiple", "multiple", "multiple", now, now);
      let importedCount = 0;
      let duplicateCount = 0;
      const insert = database.prepare(`
        INSERT OR IGNORE INTO directory_import_records (
          batch_id, source, source_record_id, source_name, source_url, name, city, state,
          neighborhood, phone, website, photo_url, photo_authorized, cref_number, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const audit = database.prepare(`
        INSERT INTO profile_audit_events (import_record_id, event_type, summary, actor, created_at)
        VALUES (?, 'imported', ?, 'admin', ?)
      `);
      for (let index = 0; index < records.length; index += 1) {
        const entry = validated[index];
        if (!entry || !("value" in entry) || !entry.value) continue;
        const item = entry.value;
        const inserted = insert.run(batch.lastInsertRowid, source, item.sourceRecordId, sourceName, item.sourceUrl, item.name, item.city || pilotLocation.city, item.state || pilotLocation.state, item.neighborhood, item.phone, item.website, item.photoUrl || "", item.photoAuthorized ? 1 : 0, item.crefNumber || "", now, now);
        if (!inserted.changes) {
          duplicateCount += 1;
          continue;
        }
        importedCount += 1;
        audit.run(inserted.lastInsertRowid, `Importado da fonte autorizada: ${sourceName}. Aguardando conferência manual de identidade e CREF.`, now);
      }
      database.prepare("UPDATE directory_import_batches SET imported_count = ?, duplicate_count = ? WHERE id = ?").run(importedCount, duplicateCount, batch.lastInsertRowid);
      return { batchId: Number(batch.lastInsertRowid), importedCount, duplicateCount };
    })();
    return NextResponse.json({ ok: true, ...result, statuses: { claim: "unclaimed", cref: "not_checked", identity: "not_checked", published: false } }, { status: 201 });
  } finally {
    database.close();
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Origem não autorizada." }, { status: 403 });
  const parsed = await readJson(request);
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const body = parsed.body;
  const id = Number(body.id);
  if (!Number.isSafeInteger(id) || id < 1) return NextResponse.json({ error: "Registro inválido." }, { status: 400 });
  const crefStatus = body.crefStatus === undefined ? undefined : clean(body.crefStatus, 30);
  const identityStatus = body.identityStatus === undefined ? undefined : clean(body.identityStatus, 30);
  const claimStatus = body.claimStatus === undefined ? undefined : clean(body.claimStatus, 30);
  const publicationStatus = body.publicationStatus === undefined ? undefined : clean(body.publicationStatus, 30);
  const crefNumber = body.crefNumber === undefined ? undefined : clean(body.crefNumber, 40);
  const photoUrl = body.photoUrl === undefined ? undefined : clean(body.photoUrl, 500);
  const photoAuthorized = body.photoAuthorized === true;
  const crefSourceUrl = body.crefSourceUrl === undefined ? undefined : clean(body.crefSourceUrl, 500);
  const notes = body.notes === undefined ? undefined : clean(body.notes, 1000);
  const claimConfirmed = body.claimConfirmed === true;
  if (!crefStatus && !identityStatus && !claimStatus && !publicationStatus && crefNumber === undefined && photoUrl === undefined && crefSourceUrl === undefined && notes === undefined) return NextResponse.json({ error: "Nenhuma atualização informada." }, { status: 400 });
  if (crefStatus && !(crefStatuses as readonly string[]).includes(crefStatus)) return NextResponse.json({ error: "Estado de CREF inválido." }, { status: 400 });
  if (identityStatus && !(identityStatuses as readonly string[]).includes(identityStatus)) return NextResponse.json({ error: "Estado de identidade inválido." }, { status: 400 });
  if (claimStatus && !(claimStatuses as readonly string[]).includes(claimStatus)) return NextResponse.json({ error: "Estado de reivindicação inválido." }, { status: 400 });
  if (publicationStatus && !(publicationStatuses as readonly string[]).includes(publicationStatus)) return NextResponse.json({ error: "Estado de publicação inválido." }, { status: 400 });
  if (publicationStatus === "published" && body.publishConfirmed !== true) return NextResponse.json({ error: "Confirme explicitamente a publicação deste perfil mínimo." }, { status: 400 });
  if (crefSourceUrl && !/^https:\/\//i.test(crefSourceUrl)) return NextResponse.json({ error: "A evidência do CREF precisa de uma URL HTTPS." }, { status: 400 });
  if (photoUrl && !/^https:\/\//i.test(photoUrl)) return NextResponse.json({ error: "A foto precisa usar HTTPS." }, { status: 400 });
  if (photoUrl && !photoAuthorized) return NextResponse.json({ error: "Confirme a autorização de uso da foto." }, { status: 400 });
  if (crefStatus === "active" && (!crefNumber || !crefSourceUrl)) return NextResponse.json({ error: "Para marcar CREF ativo, informe o número e a URL da fonte oficial consultada." }, { status: 400 });
  if (claimStatus === "claimed" && (!claimConfirmed || !notes)) return NextResponse.json({ error: "Para confirmar a reivindicação, registre a confirmação do próprio profissional e marque claimConfirmed como true." }, { status: 400 });

  const database = getDatabase();
  try {
    const now = new Date().toISOString();
    const updated = database.transaction(() => {
      const current = database.prepare("SELECT * FROM directory_import_records WHERE id = ?").get(id) as Record<string, unknown> | undefined;
      if (!current) return null;
      const nextCref = crefStatus || String(current.cref_status);
      const nextNumber = crefNumber ?? String(current.cref_number || "");
      const nextCrefUrl = crefSourceUrl ?? String(current.cref_source_url || "");
      if (nextCref === "active" && (!nextNumber || !nextCrefUrl)) return { error: "Para marcar CREF ativo, informe o número e a URL da fonte oficial consultada." } as const;
      const nextIdentity = identityStatus || String(current.identity_match_status);
      const nextClaim = claimStatus || String(current.claim_status);
      if (nextClaim === "claimed" && nextIdentity !== "matched") return { error: "A identidade precisa estar marcada como correspondente antes de confirmar a reivindicação." } as const;
      const nextPublication = publicationStatus || String(current.publication_status);
      if (publicationStatus === "published" && body.publishConfirmed !== true) return { error: "A publicação precisa ser confirmada pelo administrador." } as const;
      const nextPublishedAt = publicationStatus === "published" ? now : publicationStatus === "suspended" || publicationStatus === "unpublished" ? null : current.published_at;
      if (publicationStatus === "suspended" || publicationStatus === "unpublished") {
        database.prepare("UPDATE professional_profiles SET status = 'archived', updated_at = ? WHERE import_record_id = ?").run(now, id);
      }
      if (claimStatus) {
        const contactPublic = claimStatus === "claimed" ? 1 : 0;
        database.prepare("UPDATE professional_leads SET contact_public = ? WHERE source_import_record_id = ?").run(contactPublic, id);
        database.prepare("UPDATE professional_profiles SET claim_status = ? WHERE import_record_id = ?").run(nextClaim, id);
      }
      const checkedAt = crefStatus && crefStatus !== "not_checked" ? now : crefStatus ? null : current.cref_checked_at;
      const nextPhotoUrl = photoUrl ?? String(current.photo_url || "");
      const nextPhotoAuthorized = photoUrl === undefined ? Number(current.photo_authorized || 0) : photoAuthorized ? 1 : 0;
      if (crefStatus && crefStatus !== "not_checked") {
        database.prepare("INSERT INTO verification_evidence (import_record_id, status, cref_number, source_url, checked_at, notes) VALUES (?, ?, ?, ?, ?, ?)")
          .run(id, crefStatus, nextNumber, nextCrefUrl, now, notes ?? current.notes);
      }
      database.prepare(`
        UPDATE directory_import_records SET cref_number = ?, cref_status = ?, cref_checked_at = ?,
          cref_source_url = ?, identity_match_status = ?, claim_status = ?,
          claim_confirmed_at = ?, photo_url = ?, photo_authorized = ?, publication_status = ?, published_at = ?, notes = ?, updated_at = ? WHERE id = ?
      `).run(nextNumber, nextCref, checkedAt, nextCrefUrl, nextIdentity, nextClaim, claimStatus === "claimed" ? now : claimStatus ? null : current.claim_confirmed_at, nextPhotoUrl, nextPhotoAuthorized, nextPublication, nextPublishedAt, notes ?? current.notes, now, id);
      const changes: string[] = [];
      if (crefStatus) changes.push(`CREF: ${crefStatus}`);
      if (identityStatus) changes.push(`identidade: ${identityStatus}`);
      if (claimStatus) changes.push(`reivindicação: ${claimStatus}`);
      if (publicationStatus) changes.push(`publicação: ${publicationStatus}`);
      if (crefNumber !== undefined) changes.push("número CREF atualizado");
      if (crefSourceUrl !== undefined) changes.push("fonte CREF atualizada");
      if (photoUrl !== undefined) changes.push("foto atualizada");
      if (notes !== undefined && !claimStatus) changes.push("notas atualizadas");
      database.prepare("INSERT INTO profile_audit_events (import_record_id, event_type, summary, actor, created_at) VALUES (?, 'review_updated', ?, 'admin', ?)").run(id, changes.join("; "), now);
      if (publicationStatus === "published") {
        const profile = publishImportedProfile(database, id);
        if (profile && typeof profile === "object" && "error" in profile) return profile;
      }
      return { id, crefStatus: nextCref, identityStatus: nextIdentity, claimStatus: nextClaim, publicationStatus: nextPublication, published: nextPublication === "published" } as const;
    })();
    if (!updated) return NextResponse.json({ error: "Registro do piloto não encontrado." }, { status: 404 });
    if ("error" in updated) return NextResponse.json({ error: updated.error }, { status: 409 });
    return NextResponse.json({ ok: true, record: updated });
  } finally {
    database.close();
  }
}
