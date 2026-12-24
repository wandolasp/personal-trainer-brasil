import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight, BadgeCheck, MapPin, Search, ShieldCheck, Star } from "lucide-react";
import { getCity, cities } from "@/data/places";
import { getCityTrainers } from "@/lib/directory";

type Props = { params: Promise<{ city: string }> };

export const dynamic = "force-dynamic";

export function generateStaticParams() { return cities.map((city) => ({ city: city.slug })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city } = await params;
  const location = getCity(city);
  if (!location) return { title: "Cidade não encontrada | Personal Trainer Brasil" };
  return { title: `Personal trainer em ${location.name} | Personal Trainer Brasil`, description: `Encontre personal trainers em ${location.name}. Compare profissionais por bairro, objetivo, formato de atendimento, preço e avaliações.` };
}

export default async function CityPage({ params }: Props) {
  const { city } = await params;
  const location = getCity(city);
  if (!location) notFound();
  const cityTrainers = getCityTrainers(location.name);
  const activeNeighborhoods = location.neighborhoods.filter((item) => cityTrainers.some((trainer) => trainer.neighborhood === item.name));
  const listJsonLd = { "@context": "https://schema.org", "@type": "ItemList", name: `Personal trainers em ${location.name}`, numberOfItems: cityTrainers.length, itemListElement: cityTrainers.map((trainer, index) => ({ "@type": "ListItem", position: index + 1, url: `/profissional/${trainer.slug}`, name: trainer.name })) };

  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listJsonLd) }} />
    <main className="city-page"><header className="profile-header"><a href="/" className="brand"><span className="brand-mark">PT</span><span>personal<span>trainer</span><b>.br</b></span></a><a href="/personal-trainer" className="back-link"><ArrowRight size={16} /> Todas as cidades</a></header><section className="city-hero"><div><p className="eyebrow"><MapPin size={14} /> Diretório local</p><h1>Personal trainers em {location.name}</h1><p>Compare profissionais que atendem em bairros de {location.name}, com informações sobre objetivo, formato, disponibilidade e faixa de preço.</p></div><div className="city-stat"><strong>{cityTrainers.length}</strong><span>perfis disponíveis<br />nesta primeira região</span></div></section><section className="city-content">{activeNeighborhoods.length > 0 && <div className="neighborhood-chips"><span>Bairros com profissionais:</span>{activeNeighborhoods.map((item) => <a key={item.slug} href={`/personal-trainer/${location.slug}/${item.slug}`}>{item.name}</a>)}</div>}<div className="city-toolbar"><div><h2>Profissionais em destaque</h2><p>Ordenados por completude do perfil e sinais de confiança.</p></div><a href="/personal-trainer" className="filter-button"><Search size={16} /> Ver especialidades</a></div><div className="city-grid">{cityTrainers.map((trainer) => <article className="city-card" key={trainer.slug}><div className={`trainer-avatar ${trainer.tone}`}>{trainer.initials}</div><div className="city-card-content"><div className="city-card-title"><h3>{trainer.name}</h3>{trainer.cref === "Verificado" && <BadgeCheck size={17} className="verified" />}</div><p className="trainer-location"><MapPin size={14} /> {trainer.neighborhood}, {trainer.city}</p><p className="trainer-specialty">{trainer.specialty}</p><div className="city-card-tags">{trainer.goals.map((goal) => <span key={goal}>{goal}</span>)}</div><div className="city-card-footer"><span><Star size={14} fill="currentColor" /> {trainer.rating} <em>({trainer.reviews})</em></span><a href={`/profissional/${trainer.slug}`}>Ver perfil <ArrowRight size={14} /></a></div></div></article>)}</div></section><section className="city-trust"><ShieldCheck size={22} /><div><h2>Uma busca local feita para escolher melhor.</h2><p>Esta página reúne perfis disponíveis nesta primeira região. Novos bairros só entram no diretório quando houver profissionais e informações suficientes para ajudar você.</p></div></section></main>
  </>;
}
