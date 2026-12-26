import type { Metadata } from "next";
import { ArrowLeft, Search } from "lucide-react";
import DirectoryResults from "./DirectoryResults";
import { getPublishedTrainers } from "@/lib/directory";
import { searchDirectory, type DirectorySearchParams } from "@/lib/directory-search";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Buscar personal trainer | Personal Trainer Brasil",
  description: "Encontre personal trainers por cidade, bairro, objetivo, formato de atendimento e faixa de preço.",
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

function single(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function SearchPage({ searchParams }: Props) {
  const raw = await searchParams;
  const params: DirectorySearchParams = {
    q: single(raw.q),
    city: single(raw.city),
    neighborhood: single(raw.neighborhood),
    goal: single(raw.goal),
    format: single(raw.format),
    minPrice: single(raw.minPrice),
    maxPrice: single(raw.maxPrice),
    verified: single(raw.verified),
    sort: single(raw.sort),
    page: single(raw.page),
  };
  const result = searchDirectory(getPublishedTrainers(), params);

  return <main className="directory-search-page">
    <header className="directory-search-header"><a href="/" className="brand"><span className="brand-mark">PT</span><span>personal<span>trainer</span><b>.br</b></span></a><a href="/" className="back-link"><ArrowLeft size={15} /> Início</a></header>
    <section className="directory-search-heading"><p className="eyebrow"><Search size={14} /> Diretório</p><h1>Encontre um personal trainer</h1><p>Refine por objetivo, região, formato e preço. Compartilhe a URL para guardar esta busca.</p></section>
    <DirectoryResults params={params} initialResult={result} />
  </main>;
}
