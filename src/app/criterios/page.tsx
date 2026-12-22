import type { Metadata } from "next";
import { ArrowRight, BadgeCheck, Check, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Critérios de verificação | Personal Trainer Brasil",
  description: "Entenda como funcionam os níveis de informação, verificação e atualização dos perfis do Personal Trainer Brasil.",
};

const levels = [
  ["Perfil informado", "Informações enviadas pelo profissional, ainda sem conferência documental pela plataforma."],
  ["Perfil reivindicado", "O profissional confirmou que controla o perfil e pode atualizar os dados publicados."],
  ["CREF conferido", "O registro informado foi conferido conforme o procedimento disponível e a data indicada no perfil."],
  ["Avaliação verificada", "A avaliação está associada a uma interação elegível e passou pelos controles de moderação."],
];

export default function CriteriaPage() {
  return <main className="criteria-page"><header className="profile-header"><a href="/" className="brand"><span className="brand-mark">PT</span><span>personal<span>trainer</span><b>.br</b></span></a><a href="/" className="back-link">Voltar para a busca</a></header><section className="criteria-hero"><p className="eyebrow"><ShieldCheck size={14} /> Transparência</p><h1>O que cada selo significa.</h1><p>Um selo mostra o que foi conferido. Não é uma promessa de resultado, uma certificação emitida pelo diretório ou um endosso de qualquer órgão profissional.</p></section><section className="criteria-content"><div className="criteria-intro"><h2>Níveis de informação</h2><p>Os perfis evoluem conforme o profissional confirma dados e apresenta evidências. A data da conferência deve ficar visível para o usuário.</p></div><div className="criteria-levels">{levels.map(([title, text], index) => <article className="criteria-level" key={title}><span className="criteria-number">0{index + 1}</span><div className="criteria-icon">{index > 1 ? <BadgeCheck size={19} /> : <Check size={19} />}</div><div><h3>{title}</h3><p>{text}</p></div></article>)}</div><div className="criteria-note"><ShieldCheck size={20} /><div><h2>Como escolher com mais segurança</h2><p>Confira a formação, o registro profissional quando aplicável, a experiência, o local, o preço e a disponibilidade. Pergunte sobre sua necessidade antes de contratar e denuncie informações incorretas pelo canal de contato.</p></div></div><a className="text-link" href="/cadastro">Sou personal trainer e quero reivindicar meu perfil <ArrowRight size={16} /></a></section></main>;
}
