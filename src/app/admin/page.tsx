"use client";

import { useEffect, useState } from "react";
import { Check, ChevronDown, Download, LockKeyhole, LogOut, RefreshCw, ShieldAlert } from "lucide-react";

type Lead = { id: number; name: string; email: string; phone: string; city: string; neighborhood: string; specialty: string; cref: string; status: string; created_at: string };
const statusLabels: Record<string, string> = { pending_review: "Pendente", approved: "Aprovado", rejected: "Rejeitado", archived: "Arquivado" };

export default function AdminPage() {
  const [token, setToken] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function login(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true); setError("");
    const response = await fetch("/api/admin/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) });
    const result = await response.json();
    setLoading(false);
    if (!response.ok) { setError(result.error || "Não foi possível entrar."); return; }
    setAuthenticated(true); loadLeads();
  }

  async function loadLeads() {
    const response = await fetch("/api/admin/cadastros", { cache: "no-store" });
    const result = await response.json();
    if (!response.ok) { setError(result.error || "Não foi possível carregar os cadastros."); return; }
    setLeads(result.leads);
  }

  async function changeStatus(id: number, status: string) {
    const response = await fetch("/api/admin/cadastros", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status }) });
    if (response.ok) setLeads((current) => current.map((lead) => lead.id === id ? { ...lead, status } : lead));
    else setError("Não foi possível atualizar o status.");
  }

  async function logout() { await fetch("/api/admin/auth", { method: "DELETE" }); setAuthenticated(false); setToken(""); }

  if (!authenticated) return <main className="admin-page"><div className="admin-login"><div className="admin-lock"><LockKeyhole size={22} /></div><p className="eyebrow">Área restrita</p><h1>Painel de revisão</h1><p>Use o token administrativo configurado no ambiente para acessar os cadastros.</p><form onSubmit={login}><label>Token administrativo<input type="password" value={token} onChange={(event) => setToken(event.target.value)} autoComplete="current-password" /></label>{error && <small className="field-error">{error}</small>}<button className="submit-button" type="submit" disabled={loading}>{loading ? "Verificando..." : "Entrar"}</button></form></div></main>;

  return <main className="admin-page"><header className="admin-header"><div className="brand"><span className="brand-mark">PT</span><span>personal<span>trainer</span><b>.br</b></span></div><div className="admin-actions"><button onClick={loadLeads}><RefreshCw size={15} /> Atualizar</button><a className="admin-export" href="/api/admin/cadastros/export"><Download size={15} /> Exportar CSV</a><button onClick={logout}><LogOut size={15} /> Sair</button></div></header><section className="admin-content"><div className="admin-title"><div><p className="eyebrow">Moderação</p><h1>Cadastros recebidos</h1><p>Revise as informações antes de aprovar qualquer perfil público.</p></div><span className="lead-count">{leads.length} cadastro{leads.length === 1 ? "" : "s"}</span></div>{error && <div className="admin-error"><ShieldAlert size={17} />{error}</div>}<div className="leads-table">{leads.length === 0 ? <div className="admin-empty"><Check size={22} /><h2>Nenhum cadastro ainda.</h2><p>Os novos cadastros aparecerão aqui.</p></div> : leads.map((lead) => <article className="lead-row" key={lead.id}><div className="lead-main"><span className="lead-id">#{lead.id}</span><div><h2>{lead.name}</h2><p>{lead.specialty} · {lead.city}{lead.neighborhood ? `, ${lead.neighborhood}` : ""}</p></div></div><div className="lead-contact"><a href={`mailto:${lead.email}`}>{lead.email}</a><span>{lead.phone}</span>{lead.cref && <small>CREF: {lead.cref}</small>}</div><label className="status-select"><span>Status</span><select value={lead.status} onChange={(event) => changeStatus(lead.id, event.target.value)}><option value="pending_review">Pendente</option><option value="approved">Aprovado</option><option value="rejected">Rejeitado</option><option value="archived">Arquivado</option></select><ChevronDown size={14} /></label><span className={`status-badge status-${lead.status}`}>{statusLabels[lead.status] || lead.status}</span></article>)}</div></section></main>;
}
