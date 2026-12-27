import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, CalendarDays, Check, MapPin, MessageCircle, ShieldCheck, Star } from "lucide-react";
import TrustBadge from "@/components/TrustBadge";
import ContactForm from "./ContactForm";
import { getProfileContact, getPublishedTrainers, getTrainer } from "@/lib/directory";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return getPublishedTrainers().map((trainer) => ({ slug: trainer.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const trainer = getTrainer(slug);
  if (!trainer) return { title: "Perfil não encontrado | Personal Trainer Brasil" };
  return {
    title: `${trainer.name} | Personal trainer em ${trainer.neighborhood || trainer.city}`,
    description: `${trainer.name} é personal trainer em ${trainer.neighborhood ? `${trainer.neighborhood}, ` : ""}${trainer.city}. Veja especialidade, formato de atendimento e disponibilidade informados.`,
  };
}

export default async function TrainerProfile({ params }: Props) {
  const { slug } = await params;
  const trainer = getTrainer(slug);
  if (!trainer) notFound();

  const profileJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    name: `${trainer.name}, personal trainer em ${trainer.city}`,
    mainEntity: {
      "@type": "Person",
      name: trainer.name,
      jobTitle: "Personal trainer",
      description: trainer.bio,
      knowsAbout: trainer.goals,
      address: { "@type": "PostalAddress", addressLocality: trainer.city, addressRegion: trainer.state },
    },
  };
  const hasReviews = trainer.reviews > 0;
  const trustLevel = trainer.claimStatus === "unclaimed" ? "unclaimed" : trainer.cref === "Verificado" ? "verified" : trainer.cref === "Informado" ? "informed" : trainer.cref === "Não conferido" ? "unverified" : "missing";
  const contactProfile = getProfileContact(slug);

  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(profileJsonLd) }} />
    <main className="profile-page">
      <header className="profile-header"><a href="/" className="brand"><span className="brand-mark">PT</span><span>personal<span>trainer</span><b>.br</b></span></a><a href="/" className="back-link"><ArrowLeft size={16} /> Voltar para a busca</a></header>
      <section className="profile-hero">
        <div className={`profile-avatar ${trainer.tone}`}>{trainer.photoUrl ? <img className="profile-photo" src={trainer.photoUrl} alt={`Foto de ${trainer.name}`} /> : trainer.initials}</div>
        <div className="profile-heading"><p className="eyebrow">Perfil do profissional</p><h1>{trainer.name}</h1><p className="profile-location"><MapPin size={16} /> {trainer.neighborhood ? `${trainer.neighborhood}, ` : ""}{trainer.city} · {trainer.format}</p>{hasReviews ? <div className="profile-rating"><Star size={16} fill="currentColor" /> {trainer.rating} <span>({trainer.reviews} avaliações)</span></div> : <div className="profile-rating profile-rating-empty">Avaliações ainda não disponíveis</div>}<div className="profile-trust"><TrustBadge level={trustLevel} /></div></div>
        <a className="contact-button" href="#contato"><MessageCircle size={17} /> Solicitar contato</a>
      </section>
      <div className="profile-layout"><div className="profile-main"><section className="profile-section"><h2>Sobre o trabalho</h2><p>{trainer.bio}</p></section><section className="profile-section"><h2>Especialidades</h2><div className="tag-list">{trainer.goals.map((goal) => <span key={goal}><Check size={14} /> {goal}</span>)}</div></section><section className="profile-section"><h2>Avaliações</h2>{hasReviews ? <><div className="review-summary"><strong>{trainer.rating}</strong><div><div className="stars">★★★★★</div><small>Baseado em {trainer.reviews} avaliações</small></div></div><p className="review-note">Avaliações exibidas neste perfil ainda estão em revisão quanto à elegibilidade e origem.</p></> : <p className="review-note">Este perfil ainda não possui avaliações verificadas. O histórico será exibido quando houver interações elegíveis e moderação.</p>}</section><section className="profile-section contact-section" id="contato"><h2>Fale com {trainer.name.split(" ")[0]}</h2>{contactProfile ? <><p>Conte seu objetivo e a melhor forma de retorno. A solicitação será encaminhada diretamente ao profissional.</p><ContactForm slug={trainer.slug} trainerName={trainer.name} /></> : <p className="review-note">{trainer.claimStatus === "unclaimed" ? "Este perfil foi encontrado em uma fonte autorizada e ainda não foi reivindicado pelo profissional. Estamos mantendo apenas informações mínimas enquanto aguardamos a confirmação." : "Este perfil de demonstração ainda não possui um canal de contato publicado. Os perfis reais terão solicitação de contato após a revisão."}</p>}</section></div><aside className="profile-aside"><div className="aside-card"><div className="verification-title"><ShieldCheck size={19} /><strong>Informações do perfil</strong></div><div className="verification-row"><span>Registro profissional</span><b className={trainer.cref === "Verificado" ? "status-ok" : "status-pending"}>{trainer.cref === "Verificado" ? "CREF conferido" : trainer.cref === "Não conferido" ? "CREF não conferido" : "Informação enviada"}</b></div>{trainer.crefCheckedAt && <div className="verification-row"><span>Consulta do CREF</span><b className="status-ok">{trainer.crefSourceUrl ? <a href={trainer.crefSourceUrl} target="_blank" rel="noreferrer">{new Date(trainer.crefCheckedAt).toLocaleDateString("pt-BR")} · fonte</a> : new Date(trainer.crefCheckedAt).toLocaleDateString("pt-BR")}</b></div>}<div className="verification-row"><span>Atendimento</span><b>{trainer.format}</b></div><div className="verification-row"><span>Disponibilidade</span><b>{trainer.availability}</b></div><div className="verification-row"><span>Investimento</span><b>{trainer.price}{trainer.pricePeriod ? ` / ${trainer.pricePeriod}` : ""}</b></div></div><div className="aside-card aside-tip"><CalendarDays size={18} /><p>{trainer.claimStatus === "unclaimed" ? `Este perfil ainda não foi confirmado pelo profissional. ${trainer.cref === "Verificado" ? "O CREF conferido informa o registro na data da consulta" : "O CREF ainda não foi conferido"}; isso não representa endosso de qualidade.` : "Combine objetivo, local e horários antes de começar. O primeiro contato é sem compromisso."}</p></div></aside></div>
    </main>
  </>;
}
