"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Check, CircleAlert, FileUp, RefreshCw, ShieldCheck } from "lucide-react";

type ImportRecord = {
  id: number;
  source: string;
  source_record_id: string;
  source_name: string;
  source_url: string;
  name: string;
  city: string;
  state: string;
  neighborhood: string;
  phone: string;
  website: string;
  photo_url: string;
  photo_authorized: number;
  cref_number: string;
  cref_status: "not_checked" | "active" | "inactive" | "uncertain";
  cref_checked_at: string | null;
  cref_source_url: string;
  identity_match_status: "not_checked" | "matched" | "uncertain" | "not_matched";
  claim_status: "unclaimed" | "claim_pending" | "claimed";
  publication_status: "unpublished" | "published" | "suspended";
  published_at: string | null;
  notes: string;
  created_at: string;
};
type Totals = { total: number; cref_active: number; uncertain: number; claimed: number };

const sourceLabels: Record<string, string> = { google_places_api: "Places API autorizado", official_cref: "Fonte oficial CREF", authorized_csv: "CSV autorizado", manual: "Manual" };
const crefLabels: Record<string, string> = { not_checked: "Não conferido", active: "Ativo", inactive: "Inativo", uncertain: "Incerto" };
const identityLabels: Record<string, string> = { not_checked: "Não conferida", matched: "Correspondente", uncertain: "Incerta", not_matched: "Não corresponde" };
const claimLabels: Record<string, string> = { unclaimed: "Não reivindicado", claim_pending: "Confirmação pendente", claimed: "Confirmado pelo profissional" };
const publicationLabels: Record<string, string> = { unpublished: "Não publicado", published: "Publicado", suspended: "Suspenso" };

export default function ImportReviewQueue() {
  const [records, setRecords] = useState<ImportRecord[]>([]);
  const [totals, setTotals] = useState<Totals>({ total: 0, cref_active: 0, uncertain: 0, claimed: 0 });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [source, setSource] = useState("authorized_csv");
  const [sourceName, setSourceName] = useState("");
  const [csv, setCsv] = useState("");
  const [authorized, setAuthorized] = useState(false);
  const [filter, setFilter] = useState("all");

  async function load() {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/importacoes", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Não foi possível carregar a fila.");
      setRecords(result.records || []);
      setTotals(result.totals || { total: 0, cref_active: 0, uncertain: 0, claimed: 0 });
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Falha ao carregar a fila.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  const filtered = useMemo(() => records.filter((record) => {
    if (filter === "cref") return record.cref_status === "active";
    if (filter === "identity") return record.identity_match_status === "uncertain" || record.identity_match_status === "not_checked";
    if (filter === "unclaimed") return record.claim_status !== "claimed";
    return true;
  }), [filter, records]);

  async function importCsv(event: React.FormEvent) {
    event.preventDefault();
    setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/importacoes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ source, sourceName, csv, authorizedSource: authorized }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Importação recusada.");
      setNotice(`${result.importedCount} registro(s) importado(s); ${result.duplicateCount} duplicado(s) ignorado(s). Nenhum perfil foi publicado.`);
      setCsv(""); await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Falha na importação.");
    }
  }

  async function updateRecord(id: number, patch: Record<string, unknown>) {
    setBusy(id); setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/importacoes", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, ...patch }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Não foi possível salvar a revisão.");
      setNotice("Revisão registrada na trilha de auditoria."); await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Falha ao salvar a revisão.");
    } finally {
      setBusy(null);
    }
  }

  return <main className="admin-page import-page">
    <header className="admin-header"><a className="back-link" href="/admin"><ArrowLeft size={15} /> Voltar ao painel</a><div className="admin-actions"><button onClick={() => void load()}><RefreshCw size={15} /> Atualizar fila</button></div></header>
    <section className="admin-content import-content">
      <div className="admin-title"><div><p className="eyebrow">Diretório · todas as localidades</p><h1>Revisão de perfis importados</h1><p>Importação autorizada, conferência e reivindicação são etapas independentes. Nada nesta fila é publicado automaticamente.</p></div><span className="lead-count">{totals.total} registros</span></div>
      {error && <div className="admin-error"><CircleAlert size={16} />{error}</div>}{notice && <div className="import-notice"><Check size={16} />{notice}</div>}
      <div className="import-metrics"><article><strong>{totals.total}</strong><span>importados</span></article><article><strong>{totals.cref_active}</strong><span>CREF ativo conferido</span></article><article><strong>{totals.uncertain}</strong><span>identidade incerta</span></article><article><strong>{totals.claimed}</strong><span>reivindicados</span></article></div>
      <section className="import-panel"><div className="import-panel-heading"><span><FileUp size={17} /></span><div><h2>Adicionar lote autorizado</h2><p>O arquivo deve conter <code>source_record_id,name,city,state,neighborhood</code>; phone, website, photo_url, source_url e cref_number são opcionais.</p></div></div><form className="import-form" onSubmit={importCsv}><label>Tipo de fonte<select value={source} onChange={(event) => setSource(event.target.value)}><option value="authorized_csv">CSV autorizado</option><option value="google_places_api">Places API autorizado</option><option value="official_cref">Fonte oficial CREF</option><option value="manual">Manual</option></select></label><label>Nome da fonte<input required maxLength={120} value={sourceName} onChange={(event) => setSourceName(event.target.value)} placeholder="Ex.: exportação autorizada de ..." /></label><label>Conteúdo CSV<textarea required value={csv} onChange={(event) => setCsv(event.target.value)} placeholder={'source_record_id,name,city,state,neighborhood,phone,website,photo_url,photo_authorized,source_url,cref_number\nref-001,Nome do profissional,São Paulo,SP,Belém,,,,,, '} /></label><label className="import-consent"><input type="checkbox" checked={authorized} onChange={(event) => setAuthorized(event.target.checked)} /><span>Confirmo que tenho autorização para importar e usar esses dados para este diretório e que a fonte declarada permite esse uso.</span></label><button className="submit-button" type="submit" disabled={!authorized || !csv.trim() || !sourceName.trim()}>Importar para revisão</button></form></section>
      <div className="import-queue-heading"><div><h2>Fila de revisão</h2><p>Registros importados começam como CREF não conferido, identidade não conferida e não reivindicado.</p></div><select value={filter} onChange={(event) => setFilter(event.target.value)}><option value="all">Todos os registros</option><option value="cref">CREF ativo</option><option value="identity">Identidade por conferir</option><option value="unclaimed">Não reivindicados</option></select></div>
      <div className="import-record-list">{loading ? <div className="admin-empty">Carregando fila...</div> : filtered.length === 0 ? <div className="admin-empty"><ShieldCheck size={22} /><h2>{records.length ? "Nenhum resultado neste filtro." : "A fila está vazia."}</h2><p>{records.length ? "Escolha outro filtro para revisar os registros." : "Importe um CSV autorizado para começar o piloto."}</p></div> : filtered.map((record) => <ImportReviewCard key={record.id} record={record} busy={busy === record.id} onUpdate={updateRecord} />)}</div>
    </section>
  </main>;
}

function ImportReviewCard({ record, busy, onUpdate }: { record: ImportRecord; busy: boolean; onUpdate: (id: number, patch: Record<string, unknown>) => Promise<void> }) {
  const [crefNumber, setCrefNumber] = useState(record.cref_number);
  const [crefSourceUrl, setCrefSourceUrl] = useState(record.cref_source_url);
  const [photoUrl, setPhotoUrl] = useState(record.photo_url);
  const [photoAuthorized, setPhotoAuthorized] = useState(Boolean(record.photo_authorized));
  const [notes, setNotes] = useState(record.notes);
  const [claimConfirmed, setClaimConfirmed] = useState(false);
  const [publishConfirmed, setPublishConfirmed] = useState(false);
  return <article className="import-record-card"><header><div><h3>{record.name}</h3><p>{record.neighborhood}, {record.city}/{record.state} · {sourceLabels[record.source] || record.source_name} · ID {record.source_record_id}</p></div><span className={`import-claim-state ${record.claim_status}`}>{claimLabels[record.claim_status]}</span><span className={`import-publication-state ${record.publication_status}`}>{publicationLabels[record.publication_status]}</span></header><div className="import-record-meta">{record.phone && <span>Telefone: {record.phone}</span>}{record.website && <a href={record.website} target="_blank" rel="noreferrer">Site</a>}{record.source_url && <a href={record.source_url} target="_blank" rel="noreferrer">Fonte</a>}<span>CREF: {crefLabels[record.cref_status]}</span><span>Identidade: {identityLabels[record.identity_match_status]}</span>{record.cref_checked_at && <span>Consulta: {new Date(record.cref_checked_at).toLocaleDateString("pt-BR")}</span>}</div><div className="import-review-grid"><label>Resultado CREF<select value={record.cref_status} onChange={(event) => void onUpdate(record.id, { crefStatus: event.target.value, crefNumber, crefSourceUrl, photoUrl, photoAuthorized })}><option value="not_checked">Não conferido</option><option value="active">Ativo</option><option value="inactive">Inativo</option><option value="uncertain">Incerto</option></select></label><label>Identidade<select value={record.identity_match_status} onChange={(event) => void onUpdate(record.id, { identityStatus: event.target.value })}><option value="not_checked">Não conferida</option><option value="matched">Correspondente</option><option value="uncertain">Incerta</option><option value="not_matched">Não corresponde</option></select></label><label>Número de CREF<input value={crefNumber} onChange={(event) => setCrefNumber(event.target.value)} maxLength={40} /></label><label>Foto autorizada<input value={photoUrl} onChange={(event) => setPhotoUrl(event.target.value)} placeholder="https://..." maxLength={500} /></label><label className="import-consent"><input type="checkbox" checked={photoAuthorized} onChange={(event) => setPhotoAuthorized(event.target.checked)} /><span>Tenho autorização para usar esta foto.</span></label><label>URL da fonte oficial<input value={crefSourceUrl} onChange={(event) => setCrefSourceUrl(event.target.value)} placeholder="https://..." maxLength={500} /></label></div><label className="import-notes-field">Notas de revisão<textarea value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={1000} placeholder="Método de conferência, ressalvas e contexto da identidade" /></label><div className="import-record-actions"><label className="import-consent"><input type="checkbox" checked={claimConfirmed} onChange={(event) => setClaimConfirmed(event.target.checked)} /><span>O próprio profissional confirmou a reivindicação.</span></label><button disabled={busy || !claimConfirmed || record.identity_match_status !== "matched" || record.claim_status === "claimed"} onClick={() => void onUpdate(record.id, { claimStatus: "claimed", claimConfirmed: true, notes })}>{busy ? "Salvando..." : record.claim_status === "claimed" ? "Profissional confirmado" : "Confirmar reivindicação"}</button><button className="import-save" disabled={busy} onClick={() => void onUpdate(record.id, { crefNumber, crefSourceUrl, photoUrl, photoAuthorized, notes })}>{busy ? "Salvando..." : "Salvar revisão"}</button><button className="import-suspend" disabled={busy || record.publication_status !== "published"} onClick={() => void onUpdate(record.id, { publicationStatus: "suspended" })}>Suspender</button><label className="import-consent"><input type="checkbox" checked={publishConfirmed} onChange={(event) => setPublishConfirmed(event.target.checked)} /><span>Confirmo publicação mínima, sem contato até reivindicação.</span></label><button className="import-publish" disabled={busy || !publishConfirmed || record.publication_status === "published"} onClick={() => void onUpdate(record.id, { publicationStatus: "published", publishConfirmed: true })}>{record.publication_status === "published" ? "Perfil publicado" : "Publicar mínimo"}</button></div><small className="import-no-publish">Publicação manual exige confirmação do administrador. CREF ativo será exibido como conferido; os demais ficam como CREF não conferido. O perfil continua não reivindicado até confirmação do profissional.</small></article>;
}
