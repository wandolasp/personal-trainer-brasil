"use client";

import { FormEvent, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, BadgeCheck, MapPin, RotateCcw, Search, SlidersHorizontal, Star } from "lucide-react";
import type { Trainer } from "@/data/trainers";
import { searchDirectory, type DirectorySearchParams, type DirectorySearchResult } from "@/lib/directory-search";

type Props = { params: DirectorySearchParams; initialResult: DirectorySearchResult };

export default function DirectoryResults({ params, initialResult }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = Object.fromEntries(searchParams.entries());
  const result = initialResult;
  const activeFilters = useMemo(() => [
    params.q ? `Busca: ${params.q}` : "",
    params.city ? `Cidade: ${params.city}` : "",
    params.neighborhood ? `Bairro: ${params.neighborhood}` : "",
    params.goal ? `Objetivo: ${params.goal}` : "",
    params.format ? `Formato: ${params.format}` : "",
    params.minPrice ? `A partir de R$ ${params.minPrice}` : "",
    params.maxPrice ? `Até R$ ${params.maxPrice}` : "",
    params.verified ? "CREF conferido" : "",
  ].filter(Boolean), [params]);

  function update(next: Record<string, string | undefined>, replace = false) {
    const merged = { ...query, ...next };
    const url = new URLSearchParams();
    Object.entries(merged).forEach(([key, value]) => { if (value) url.set(key, value); });
    const href = url.size ? `${pathname}?${url.toString()}` : pathname;
    if (replace) router.replace(href, { scroll: false }); else router.push(href, { scroll: false });
  }

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const next: Record<string, string | undefined> = {};
    ["q", "city", "neighborhood", "goal", "format", "minPrice", "maxPrice"].forEach((key) => {
      const value = String(formData.get(key) || "").trim();
      next[key] = value || undefined;
    });
    next.page = undefined;
    update(next);
  }

  function clearFilters() {
    router.push(pathname, { scroll: false });
  }

  return <section className="directory-results-shell">
    <form key={searchParams.toString()} className="directory-filter-panel" onSubmit={search}>
      <div className="directory-filter-heading"><span><SlidersHorizontal size={17} /> Ajuste sua busca</span>{activeFilters.length > 0 && <button type="button" onClick={clearFilters}><RotateCcw size={13} /> Limpar</button>}</div>
      <label className="directory-field directory-query"><span>Nome, objetivo ou modalidade</span><input name="q" defaultValue={params.q || ""} placeholder="Ex.: corrida, força, Mariana" /></label>
      <div className="directory-field-grid"><label className="directory-field"><span>Cidade</span><input name="city" defaultValue={params.city || ""} placeholder="São Paulo" /></label><label className="directory-field"><span>Bairro</span><input name="neighborhood" defaultValue={params.neighborhood || ""} placeholder="Pinheiros" /></label><label className="directory-field"><span>Objetivo</span><select name="goal" defaultValue={params.goal || ""}><option value="">Todos os objetivos</option><option>Emagrecimento</option><option>Hipertrofia</option><option>Corrida</option><option>Funcional</option><option>Iniciantes</option></select></label><label className="directory-field"><span>Formato</span><select name="format" defaultValue={params.format || ""}><option value="">Todos os formatos</option><option value="presencial">Presencial</option><option value="online">Online</option></select></label><label className="directory-field"><span>Preço mínimo</span><input name="minPrice" type="number" min="0" defaultValue={params.minPrice || ""} placeholder="R$" /></label><label className="directory-field"><span>Preço máximo</span><input name="maxPrice" type="number" min="0" defaultValue={params.maxPrice || ""} placeholder="R$" /></label></div>
      <div className="directory-filter-bottom"><label className="directory-verified-check"><input type="checkbox" checked={Boolean(params.verified)} onChange={(event) => update({ verified: event.target.checked ? "1" : undefined, page: undefined })} /><span>Somente CREF conferido</span></label><button className="submit-button" type="submit"><Search size={16} /> Aplicar filtros</button></div>
    </form>
    <div className="directory-results-main"><div className="directory-results-toolbar"><div><p className="eyebrow">Resultados</p><h2>{result.total} profissional{result.total === 1 ? "" : "is"} encontrado{result.total === 1 ? "" : "s"}</h2></div><label className="directory-sort"><span>Ordenar</span><select value={params.sort || "relevance"} onChange={(event) => update({ sort: event.target.value === "relevance" ? undefined : event.target.value, page: undefined }, true)}><option value="relevance">Mais relevantes</option><option value="price-asc">Menor preço</option><option value="price-desc">Maior preço</option><option value="name">Nome</option></select></label></div>
      {activeFilters.length > 0 && <div className="directory-active-filters" aria-label="Filtros aplicados">{activeFilters.map((filter) => <span key={filter}>{filter}</span>)}</div>}
      {result.total === 0 ? <div className="empty-state directory-empty"><MapPin size={24} /><h3>Não encontramos profissionais com esses filtros.</h3><p>Remova um filtro ou amplie a região para ver outras opções.</p><button onClick={clearFilters}>Ver todos os profissionais</button></div> : <><div className="trainer-grid">{result.trainers.map((trainer) => <TrainerCard key={trainer.slug} trainer={trainer} />)}</div>{result.totalPages > 1 && <nav className="directory-pagination" aria-label="Paginação"><button disabled={result.page <= 1} onClick={() => update({ page: String(result.page - 1) })}><ArrowLeft size={15} /> Anterior</button><span>Página {result.page} de {result.totalPages}</span><button disabled={result.page >= result.totalPages} onClick={() => update({ page: String(result.page + 1) })}>Próxima <ArrowRight size={15} /></button></nav>}</>}
    </div>
  </section>;
}

function TrainerCard({ trainer }: { trainer: Trainer }) {
  return <article className="trainer-card"><div className={`trainer-avatar ${trainer.tone}`}>{trainer.photoUrl ? <img className="profile-photo" src={trainer.photoUrl} alt={`Foto de ${trainer.name}`} /> : trainer.initials}</div><div className="trainer-info"><div className="trainer-name-row"><h3>{trainer.name}</h3>{trainer.cref === "Verificado" && <BadgeCheck className="verified" size={17} />}</div><p className="trainer-location"><MapPin size={14} /> {trainer.neighborhood ? `${trainer.neighborhood}, ` : ""}{trainer.city}</p><p className="trainer-specialty">{trainer.specialty}</p><div className="trainer-meta"><span>{trainer.reviews > 0 && <><Star size={14} fill="currentColor" /> {trainer.rating} <em>({trainer.reviews})</em></>}</span><span>{trainer.format}</span></div><div className="trainer-bottom"><strong>{trainer.price}{trainer.pricePeriod ? ` / ${trainer.pricePeriod}` : ""}</strong><a href={`/profissional/${trainer.slug}`} aria-label={`Ver perfil de ${trainer.name}`}>Ver perfil <ArrowRight size={15} /></a></div></div></article>;
}
