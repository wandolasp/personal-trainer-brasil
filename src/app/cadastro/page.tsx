import type { Metadata } from "next";
import RegistrationForm from "./RegistrationForm";

export const metadata: Metadata = {
  title: "Cadastre seu perfil | Personal Trainer Brasil",
  description: "Cadastre seu perfil de personal trainer e seja encontrado por alunos que procuram atendimento na sua região.",
};

export default function RegistrationPage() {
  return (
    <main className="registration-page">
      <header className="profile-header">
        <a href="/" className="brand"><span className="brand-mark">PT</span><span>personal<span>trainer</span><b>.br</b></span></a>
        <a href="/" className="back-link">Voltar para a busca</a>
      </header>
      <section className="registration-shell">
        <div className="registration-intro">
          <p className="eyebrow">Para personal trainers</p>
          <h1>Seu trabalho merece ser encontrado.</h1>
          <p>Monte seu perfil em etapas e mostre ao aluno como você atende, quanto custa e quando está disponível. Vamos revisar as informações antes da publicação.</p>
          <ul className="registration-benefits">
            <li><span>01</span><div><strong>Perfil completo</strong><small>Mostre especialidades, formatos e bairros atendidos.</small></div></li>
            <li><span>02</span><div><strong>Mais contexto para o aluno</strong><small>Receba contatos de pessoas que já sabem o que procuram.</small></div></li>
            <li><span>03</span><div><strong>Publicação responsável</strong><small>Seu perfil só será publicado após confirmação e revisão.</small></div></li>
          </ul>
        </div>
        <RegistrationForm />
      </section>
    </main>
  );
}
