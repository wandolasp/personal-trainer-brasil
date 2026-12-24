import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight, BadgeCheck, MapPin, ShieldCheck, Star } from "lucide-react";
import { getCity, cities } from "@/data/places";
import { getCityTrainers } from "@/lib/directory";

type Props = { params: Promise<{ city: string; neighborhood: string }> };

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return cities.flatMap((city) => city.neighborhoods.map((neighborhood) => ({ city: city.slug, neighborhood: neighborhood.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city: citySlug, neighborhood: neighborhoodSlug } = await params;
  const city = getCity(citySlug);
  const neighborhood = city?.neighborhoods.find((item) => item.slug === neighborhoodSlug);
  if (!city || !neighborhood) return { title: "Local não encontrado | Personal Trainer Brasil" };
  const matches = getCityTrainers(city.name).filter((trainer) => trainer.neighborhood === neighborhood.name);
  return {
    title: `Personal trainer em ${neighborhood.name}, ${city.name} | Personal Trainer Brasil`,
    description: `Encontre personal trainers que atendem em ${neighborhood.name}, ${city.name}. Compare especialidades, formatos de atendimento, disponibilidade e avaliações.`,
    robots: matches.length > 0 ? { index: true, follow: true } : { index: false, follow: true },
  };
}

export default async function NeighborhoodPage({ params }: Props) {
  const { city: citySlug, neighborhood: neighborhoodSlug } = await params;
  const city = getCity(citySlug);
  const neighborhood = city?.neighborhoods.find((item) => item.slug === neighborhoodSlug);
  if (!city || !neighborhood) notFound();
  const cityTrainers = getCityTrainers(city.name);
  const matches = cityTrainers.filter((trainer) => trainer.neighborhood === neighborhood.name);
  const nearby = cityTrainers.filter((trainer) => trainer.neighborhood !== neighborhood.name);
  const breadcrumb = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Personal trainer", item: "/personal-trainer" }, { "@type": "ListItem", position: 2, name: city.name, item: `/personal-trainer/${city.slug}` }, { "@type": "ListItem", position: 3, name: neighborhood.name }] };

  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
    <main className="city-page"><header className="profile-header"><a href="/" className="brand"><span className="brand-mark">PT</span><span>personal<span>trainer</span><b>.br</b></span></a><a href={`/personal-trainer/${city.slug}`} className="back-link"><ArrowRight size={16} /> {city.name}</a></header><section className="city-hero"><div><p className="eyebrow"><MapPin size={14} /> {city.name} · {neighborhood.name}</p><h1>Personal trainer em {neighborhood.name}</h1><p>Profissionais que atendem em {neighborhood.name} e região. A lista cresce conforme novos perfis são confirmados pela nossa equipe.</p></div><div className="city-stat"><strong>{matches.length}</strong><span>perfil{matches.length === 1 ? "" : "s"}<br />nesta região</span></div></section><section className="city-content"><div className="city-toolbar"><div><h2>Profissionais em {neighborhood.name}</h2><p>Ordenados por completude do perfil e sinais de confiança.</p></div></div>{matches.length === 0 ? <div className="admin-empty"><ShieldCheck size={22} /><h2>Ainda estamos mapeando esta região.</h2><p>Enquanto isso, veja os profissionais de {city.name} que atendem em bairros próximos.</p></div> : <div className="city-grid">{matches.map((trainer) => <article className="city-card" key={trainer.slug}><div className={`trainer-avatar ${trainer.tone}`}>{trainer.initials}</div><div className="city-card-content"><div className="city-card-title"><h3>{trainer.name}</h3>{trainer.cref === "Verificado" && <BadgeCheck size={17} className="verified" />}</div><p className="trainer-location"><MapPin size={14} /> {trainer.neighborhood}, {trainer.city}</p><p className="trainer-specialty">{trainer.specialty}</p><div className="city-card-footer"><span><Star size={14} fill="currentColor" /> {trainer.rating} <em>({trainer.reviews})</em></span><a href={`/profissional/${trainer.slug}`}>Ver perfil <ArrowRight size={14} /></a></div></div></article>)}</div>}{nearby.length > 0 && <div className="nearby-block"><h2>Também atendem em {city.name}</h2><div className="nearby-list">{nearby.map((trainer) => <a key={trainer.slug} href={`/profissional/${trainer.slug}`} className="nearby-item"><span className={`nearby-avatar ${trainer.tone}`}>{trainer.initials}</span><span><strong>{trainer.name}</strong><small>{trainer.neighborhood} · {trainer.specialty}</small></span><ArrowRight size={15} /></a>)}</div></div>}</section><section className="city-trust"><ShieldCheck size={22} /><div><h2>Um bairro, poucos profissionais, informação honesta.</h2><p>Publicamos apenas regiões com atendimento confirmado. Bairros sem oferta ainda não geram páginas vazias.</p></div></section></main>
  </>;
}
