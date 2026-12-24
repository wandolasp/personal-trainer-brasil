import type { Metadata } from "next";
import { ArrowRight, MapPin } from "lucide-react";
import { cities, specialties } from "@/data/places";
import { getPublishedTrainers } from "@/lib/directory";

export const metadata: Metadata = {
  title: "Personal trainer por cidade e especialidade | Personal Trainer Brasil",
  description: "Navegue por cidades, bairros e especialidades para encontrar personal trainers com perfil completo, preço informado e avaliação de alunos.",
};

export const dynamic = "force-dynamic";

export default function DirectoryIndexPage() {
  const trainers = getPublishedTrainers();
  return <main className="city-page"><header className="profile-header"><a href="/" className="brand"><span className="brand-mark">PT</span><span>personal<span>trainer</span><b>.br</b></span></a><a href="/" className="back-link">Voltar para a busca</a></header><section className="city-hero"><div><p className="eyebrow"><MapPin size={14} /> Diretório</p><h1>Personal trainer por cidade</h1><p>Escolha uma cidade para ver os profissionais disponíveis, ou vá direto pela especialidade que você procura.</p></div></section><section className="city-content"><div className="city-toolbar"><div><h2>Cidades atendidas</h2><p>Regiões entram no diretório quando há profissionais confirmados.</p></div></div><div className="index-grid">{cities.map((city) => <a className="index-card" key={city.slug} href={`/personal-trainer/${city.slug}`}><span className="index-card-state">{city.stateName}</span><h3>{city.name}</h3><p>{city.neighborhoods.length} regiões mapeadas</p><span className="index-card-link">Ver profissionais <ArrowRight size={14} /></span></a>)}</div><div className="city-toolbar index-specialties"><div><h2>Especialidades</h2><p>Organizadas pelo objetivo de treino.</p></div></div><div className="index-grid">{specialties.map((specialty) => <a className="index-card" key={specialty.slug} href={`/especialidades/${specialty.slug}`}><h3>{specialty.name}</h3><p>{specialty.summary}</p><span className="index-card-link">Ver profissionais <ArrowRight size={14} /></span></a>)}</div><div className="city-toolbar index-specialties"><div><h2>Perfis publicados</h2><p>{trainers.length} profissionais na base atual.</p></div></div><div className="nearby-list">{trainers.map((trainer) => <a key={trainer.slug} href={`/profissional/${trainer.slug}`} className="nearby-item"><span className={`nearby-avatar ${trainer.tone}`}>{trainer.initials}</span><span><strong>{trainer.name}</strong><small>{trainer.neighborhood}, {trainer.city} · {trainer.specialty}</small></span><ArrowRight size={15} /></a>)}</div></section></main>;
}
