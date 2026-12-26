"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, BadgeCheck, CalendarDays, ChevronDown, MapPin, Search, ShieldCheck, SlidersHorizontal, Sparkles, Star, UsersRound } from "lucide-react";
import type { Trainer } from "@/data/trainers";

const cities = ["São Paulo", "Rio de Janeiro", "Belo Horizonte", "Curitiba", "Brasília", "Campinas"];

type HomeSearchProps = { trainers: Trainer[] };

export default function HomeSearch({ trainers }: HomeSearchProps) {
  const router = useRouter();
  const [location, setLocation] = useState("");
  const [goal, setGoal] = useState("");
  const [query, setQuery] = useState("");
  const [searched, setSearched] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [formatFilter, setFormatFilter] = useState("Todos os formatos");
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const visibleTrainers = useMemo(() => {
    if (!searched) return trainers;
    const terms = `${query} ${location} ${goal}`.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return trainers;
    return trainers.filter((trainer) => {
      const searchable = `${trainer.name} ${trainer.city} ${trainer.neighborhood} ${trainer.specialty} ${trainer.format} ${trainer.goals.join(" ")}`.toLowerCase();
      const matchesTerms = terms.every((term) => searchable.includes(term));
      const matchesFormat = formatFilter === "Todos os formatos" || (formatFilter === "Presencial" ? trainer.format.toLowerCase().includes("presencial") || !trainer.format.toLowerCase().includes("online") : trainer.format.toLowerCase().includes("online"));
      const matchesVerified = !verifiedOnly || trainer.cref === "Verificado";
      return matchesTerms && matchesFormat && matchesVerified;
    });
  }, [formatFilter, goal, location, query, searched, trainers, verifiedOnly]);

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (location.trim()) params.set("q", location.trim());
    if (goal) params.set("goal", goal);
    router.push(`/busca?${params.toString()}`);
  };

  return (
    <main>
      <div className="announcement"><Sparkles size={15} /> Perfis em fase de verificação inicial <a href="/criterios">Conheça os critérios <ArrowRight size={14} /></a></div>
      <header className="site-header">
        <a href="/" className="brand" aria-label="Personal Trainer Brasil, início"><span className="brand-mark">PT</span><span>personal<span>trainer</span><b>.br</b></span></a>
        <nav aria-label="Navegação principal"><a href="#como-funciona">Como funciona</a><a href="#para-profissionais">Para profissionais</a><a href="#seguranca">Segurança</a></nav>
        <a href="/cadastro" className="header-cta">Cadastre seu perfil <ArrowRight size={16} /></a>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-dot" /> Encontre o treino que combina com você</p>
          <h1>Seu próximo treino começa com a pessoa certa.</h1>
          <p className="hero-subtitle">Compare personal trainers por objetivo, bairro e formato de atendimento. Profissionais com informações claras para você escolher com segurança.</p>
          <form className="search-panel" onSubmit={handleSearch} aria-label="Buscar personal trainer">
            <label className="search-field"><MapPin size={19} /><span><small>Onde você treina?</small><input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Cidade ou bairro" aria-label="Cidade ou bairro" /></span></label>
            <label className="search-field"><TargetIcon /><span><small>Qual é o seu objetivo?</small><select value={goal} onChange={(event) => setGoal(event.target.value)} aria-label="Objetivo"><option value="">Escolha um objetivo</option><option>Emagrecimento</option><option>Hipertrofia</option><option>Corrida</option><option>Funcional</option></select></span><ChevronDown size={16} /></label>
            <button className="search-button" type="submit"><Search size={18} /> Buscar profissionais</button>
          </form>
          <p className="search-hint"><ShieldCheck size={15} /> Você compara antes de entrar em contato. Sem compromisso.</p>
        </div>
        <div className="hero-art" aria-label="Ilustração de uma sessão de treino">
          <div className="art-orb orb-one" /><div className="art-orb orb-two" /><div className="art-card art-stat"><span className="stat-icon"><UsersRound size={17} /></span><strong>{trainers.length}</strong><small>perfis publicados</small></div>
          <div className="art-card art-quote"><div className="mini-avatar">PT</div><div><strong>Escolha com contexto</strong><small>Objetivo, local e formato</small></div><BadgeCheck size={18} /></div>
          <div className="person-shape"><div className="person-head" /><div className="person-body" /><div className="person-arm" /><div className="person-leg one" /><div className="person-leg two" /></div>
          <div className="art-label"><span>01</span><small>Treino<br />com propósito</small></div>
        </div>
      </section>

      <section className="trust-strip"><div><span className="trust-number">01</span><span>Encontre por <b>bairro e cidade</b></span></div><div><span className="trust-number">02</span><span>Escolha por <b>objetivo e modalidade</b></span></div><div><span className="trust-number">03</span><span>Fale com quem <b>faz sentido para você</b></span></div></section>

      <section className="results section" id="resultados">
        <div className="section-heading"><div><p className="eyebrow">Para começar</p><h2>{searched && visibleTrainers.length === 0 ? "Ainda estamos chegando aí." : "Profissionais perto de você"}</h2></div><button className="filter-button" onClick={() => setShowAll(!showAll)}><SlidersHorizontal size={17} /> {showAll ? "Ocultar filtros" : "Mais filtros"}</button></div>
        {showAll && <div className="filter-row"><button className={formatFilter === "Todos os formatos" ? "active-filter" : ""} onClick={() => setFormatFilter("Todos os formatos")}>Todos os formatos</button><button className={formatFilter === "Presencial" ? "active-filter" : ""} onClick={() => setFormatFilter("Presencial")}>Presencial</button><button className={formatFilter === "Online" ? "active-filter" : ""} onClick={() => setFormatFilter("Online")}>Online</button><button className={verifiedOnly ? "active-filter" : ""} onClick={() => setVerifiedOnly(!verifiedOnly)}>Com CREF verificado</button></div>}
        {searched && visibleTrainers.length === 0 ? <div className="empty-state"><MapPin size={24} /><h3>Vamos ampliar a busca?</h3><p>Não encontramos um perfil com esses termos nos dados atuais. Tente outra cidade, bairro ou objetivo.</p><button onClick={() => { setLocation(""); setGoal(""); setQuery(""); setFormatFilter("Todos os formatos"); setVerifiedOnly(false); setSearched(false); }}>Ver todos os profissionais</button></div> : <div className="trainer-grid">{visibleTrainers.map((trainer) => <TrainerCard key={trainer.slug} trainer={trainer} />)}</div>}
        <div className="center-action"><a className="text-link" href="/busca">Abrir busca avançada <ArrowRight size={17} /></a><a className="text-link" href="/personal-trainer">Ver profissionais por cidade <ArrowRight size={17} /></a></div>
      </section>

      <section className="tagline-section"><p>O melhor treino é aquele que cabe na sua rotina, respeita seu objetivo e faz você querer voltar.</p></section>

      <section className="how section" id="como-funciona"><div className="section-heading"><div><p className="eyebrow">Sem complicação</p><h2>Escolher ficou mais simples.</h2></div><p className="section-intro">Menos tempo procurando. Mais tempo cuidando de você.</p></div><div className="steps"><Step number="01" icon={<Search />} title="Conte o que você procura" text="Escolha sua cidade, bairro, objetivo e o formato de treino que combina com sua rotina." /><Step number="02" icon={<UsersRound />} title="Compare os profissionais" text="Veja especialidades, locais de atendimento, faixa de preço e avaliações em um só lugar." /><Step number="03" icon={<CalendarDays />} title="Comece a conversa" text="Entre em contato diretamente com o profissional e combine o próximo passo." /></div></section>

      <section className="professional-banner section" id="para-profissionais"><div><p className="eyebrow light">Para personal trainers</p><h2>Seu trabalho merece ser encontrado.</h2><p>Crie um perfil completo, mostre sua especialidade e conecte-se com alunos que já estão procurando por você.</p></div><a href="/cadastro" className="light-button">Quero cadastrar meu perfil <ArrowRight size={17} /></a></section>

      <section className="safety section" id="seguranca"><div className="safety-icon"><ShieldCheck size={27} /></div><div><p className="eyebrow">Escolha com confiança</p><h2>Informação clara antes do primeiro contato.</h2><p>Estamos construindo um diretório que valoriza perfis completos, dados atualizados e profissionais identificados. Os selos de verificação mostram o que já foi conferido.</p></div><a className="text-link" href="/criterios">Conheça nossos critérios <ArrowRight size={17} /></a></section>

      <footer><div className="brand footer-brand"><span className="brand-mark">PT</span><span>personal<span>trainer</span><b>.br</b></span></div><p>Encontre o profissional certo para o seu próximo treino.</p><div className="footer-links"><a href="#como-funciona">Como funciona</a><a href="#seguranca">Segurança</a><a href="/privacidade">Privacidade</a><a href="/termos">Termos</a></div><small>© 2026 Personal Trainer Brasil. Diretório independente.</small></footer>
    </main>
  );
}

function TargetIcon() { return <span className="target-icon"><span /></span>; }
function Step({ number, icon, title, text }: { number: string; icon: React.ReactNode; title: string; text: string }) { return <article className="step"><span className="step-number">{number}</span><div className="step-icon">{icon}</div><h3>{title}</h3><p>{text}</p></article>; }
function TrainerCard({ trainer }: { trainer: Trainer }) { return <article className="trainer-card"><div className={`trainer-avatar ${trainer.tone}`}>{trainer.initials}</div><div className="trainer-info"><div className="trainer-name-row"><h3>{trainer.name}</h3>{trainer.cref === "Verificado" && <BadgeCheck className="verified" size={17} />}</div><p className="trainer-location"><MapPin size={14} /> {trainer.neighborhood}, {trainer.city}</p><p className="trainer-specialty">{trainer.specialty}</p><div className="trainer-meta"><span>{trainer.reviews > 0 && <><Star size={14} fill="currentColor" /> {trainer.rating} <em>({trainer.reviews})</em></>}</span><span>{trainer.format}</span></div><div className="trainer-bottom"><strong>{trainer.price}</strong><a href={`/profissional/${trainer.slug}`} aria-label={`Ver perfil de ${trainer.name}`}>Ver perfil <ArrowRight size={15} /></a></div></div></article>; }
