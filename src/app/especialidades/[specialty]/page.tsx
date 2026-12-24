import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight, BadgeCheck, Check, MapPin, ShieldCheck, Star } from "lucide-react";
import { getSpecialty, specialties } from "@/data/places";
import { getPublishedTrainers } from "@/lib/directory";

type Props = { params: Promise<{ specialty: string }> };

export const dynamic = "force-dynamic";
export function generateStaticParams() { return specialties.map((specialty) => ({ specialty: specialty.slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { specialty: slug } = await params;
  const specialty = getSpecialty(slug);
  if (!specialty) return { title: "Especialidade não encontrada | Personal Trainer Brasil" };
  return { title: `${specialty.name} | Personal Trainer Brasil`, description: `${specialty.summary} Encontre profissionais com essa especialidade e compare atendimento, localização e avaliações.` };
}

export default async function SpecialtyPage({ params }: Props) {
  const { specialty: slug } = await params;
  const specialty = getSpecialty(slug);
  if (!specialty) notFound();
  const matches = getPublishedTrainers().filter((trainer) => trainer.goals.includes(specialty.goal));
  return <main className="specialty-page"><header className="profile-header"><a href="/" className="brand"><span className="brand-mark">PT</span><span>personal<span>trainer</span><b>.br</b></span></a><a href="/" className="back-link">Voltar para a busca</a></header><section className="specialty-hero"><div><p className="eyebrow">Especialidade de treino</p><h1>{specialty.name}</h1><p>{specialty.summary}</p></div><div className="specialty-count"><strong>{matches.length}</strong><span>profissional{matches.length === 1 ? "" : "is"}<br />na base atual</span></div></section><section className="specialty-body"><div className="specialty-guide"><h2>O que observar ao escolher</h2><p>O objetivo do treino muda a experiência de acompanhamento. Converse sobre sua rotina, histórico, local de atendimento e como o profissional mede sua evolução.</p><div className="signal-list">{specialty.signals.map((signal) => <span key={signal}><Check size={15} /> {signal}</span>)}</div></div><div className="specialty-results"><div className="city-toolbar"><div><h2>Profissionais relacionados</h2><p>Perfis com esta especialidade informada.</p></div></div>{matches.length === 0 ? <div className="admin-empty"><ShieldCheck size={22} /><h2>Estamos ampliando a base.</h2><p>Cadastre seu perfil para ser encontrado nesta categoria.</p></div> : <div className="city-grid">{matches.map((trainer) => <article className="city-card" key={trainer.slug}><div className={`trainer-avatar ${trainer.tone}`}>{trainer.initials}</div><div className="city-card-content"><div className="city-card-title"><h3>{trainer.name}</h3>{trainer.cref === "Verificado" && <BadgeCheck size={17} className="verified" />}</div><p className="trainer-location"><MapPin size={14} /> {trainer.neighborhood}, {trainer.city}</p><p className="trainer-specialty">{trainer.specialty}</p><div className="city-card-footer"><span><Star size={14} fill="currentColor" /> {trainer.rating} <em>({trainer.reviews})</em></span><a href={`/profissional/${trainer.slug}`}>Ver perfil <ArrowRight size={14} /></a></div></div></article>)}</div>}</div></section><section className="city-trust"><ShieldCheck size={22} /><div><h2>Escolha com informação clara.</h2><p>Especialidade informada não substitui uma conversa sobre sua necessidade. Confira formação, registro, experiência e condições de atendimento antes de contratar.</p></div></section></main>;
}
