"use client";

import { useMemo, useState } from "react";
import { Check, ChevronDown, Download, ExternalLink, LockKeyhole, LogOut, RefreshCw, Search, ShieldAlert } from "lucide-react";

type Lead = { id: number; name: string; email: string; phone: string; city: string; neighborhood: string; specialty: string; cref: string; status: string; created_at: string; profile_slug?: string | null; profile_status?: string | null; published_at?: string | null };
const statusLabels: Record<string, string> = { pending_review: "Pendente", approved: "Aprovado", rejected: "Rejeitado", archived: "Arquivado" };

export default function AdminPage() {
  const [token, setToken] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");

  const filteredLeads = useMemo(() => leads.filter((lead) => {
    const matchesStatus = filter === "all" || lead.status === filter;
    const normalizedQuery = query.toLowerCase().trim();
    const matchesQuery = !normalizedQuery || `${lead.name} ${lead.email} ${lead.city} ${lead.specialty}`.toLowerCase().includes(normalizedQuery);
    return matchesStatus && matchesQuery;
  }), [filter, leads, query]);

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
    setError("");
    const response = await fetch("/api/admin/cadastros", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status }) });
    const result = await response.json().catch(() => null);
    if (response.ok) setLeads((current) => current.map((lead) => lead.id === id ? { ...lead, status, profile_slug: result?.profile?.slug || lead.profile_slug, profile_status: result?.profile?.status || lead.profile_status, published_at: result?.profile?.published_at || lead.published_at } : lead));
    else setError(result?.error || "Não foi possível atualizar o status.");
  }

  async function logout() { await fetch("/api/admin/auth", { method: "DELETE" }); setAuthenticated(false); setToken(""); }

  if (!authenticated) return <main className="admin-page"><div className="admin-login"><div className="admin-lock"><LockKeyhole size={22} /></div><p className="eyebrow">Área restrita</p><h1>Painel de revisão</h1><p>Use o token administrativo configurado no ambiente para acessar os cadastros.</p><form onSubmit={login}><label>Token administrativo<input type="password" value={token} onChange={(event) => setToken(event.target.value)} autoComplete="current-password" /></label>{error && <small className="field-error">{error}</small>}<button className="submit-button" type="submit" disabled={loading}>{loading ? "Verificando..." : "Entrar"}</button></form></div></main>;

  return <main className="admin-page"><header className="admin-header"><div className="brand"><span className="brand-mark">PT</span><span>personal<span>trainer</span><b>.br</b></span></div><div className="admin-actions"><a className="admin-studio-link" href="/admin/studio">Studio <ExternalLink size={14} /></a><button onClick={loadLeads}><RefreshCw size={15} /> Atualizar</button><a className="admin-export" href="/api/admin/cadastros/export"><Download size={15} /> Exportar CSV</a><button onClick={logout}><LogOut size={15} /> Sair</button></div></header><section className="admin-content"><div className="admin-title"><div><p className="eyebrow">Moderação</p><h1>Cadastros recebidos</h1><p>Revise as informações antes de publicar qualquer perfil público.</p></div><span className="lead-count">{leads.length} cadastro{leads.length === 1 ? "" : "s"}</span></div>{error && <div className="admin-error"><ShieldAlert size={17} />{error}</div>}<div className="admin-filters"><label className="admin-search"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por nome, cidade ou especialidade" /></label><select value={filter} onChange={(event) => setFilter(event.target.value)}><option value="all">Todos os status</option><option value="pending_review">Pendentes</option><option value="approved">Aprovados</option><option value="rejected">Rejeitados</option><option value="archived">Arquivados</option></select></div><p className="admin-result-count">{filteredLeads.length} resultado{filteredLeads.length === 1 ? "" : "s"} exibido{filteredLeads.length === 1 ? "" : "s"}</p><div className="leads-table">{filteredLeads.length === 0 ? <div className="admin-empty"><Check size={22} /><h2>{leads.length === 0 ? "Nenhum cadastro ainda." : "Nenhum resultado."}</h2><p>{leads.length === 0 ? "Os novos cadastros aparecerão aqui." : "Tente remover o filtro ou usar outro termo."}</p></div> : filteredLeads.map((lead) => <article className="lead-row" key={lead.id}><div className="lead-main"><span className="lead-id">#{lead.id}</span><div><h2>{lead.name}</h2><p>{lead.specialty} · {lead.city}{lead.neighborhood ? `, ${lead.neighborhood}` : ""}</p></div></div><div className="lead-contact"><a href={`mailto:${lead.email}`}>{lead.email}</a><span>{lead.phone}</span>{lead.cref && <small>CREF: {lead.cref}</small>}</div><label className="status-select"><span>Status</span><select value={lead.status} onChange={(event) => changeStatus(lead.id, event.target.value)}><option value="pending_review">Pendente</option><option value="approved">Publicar perfil</option><option value="rejected">Rejeitar</option><option value="archived">Arquivar</option></select><ChevronDown size={14} /></label><span className={`status-badge status-${lead.status}`}>{lead.status === "approved" && lead.profile_slug ? "Publicado" : statusLabels[lead.status] || lead.status}</span>{lead.profile_slug && lead.profile_status === "published" && <a className="lead-profile-link" href={`/profissional/${lead.profile_slug}`} target="_blank" rel="noreferrer">Ver perfil <ExternalLink size={12} /></a>}</article>)}</div></section></main>;
}
