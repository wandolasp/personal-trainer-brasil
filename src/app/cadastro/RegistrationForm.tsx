"use client";

import { FormEvent, useState } from "react";
import { ArrowRight, Check, ShieldCheck } from "lucide-react";

const initial = { name: "", email: "", phone: "", city: "", neighborhood: "", specialty: "", cref: "", consent: false };

type FormValues = typeof initial;

export default function RegistrationForm() {
  const [values, setValues] = useState<FormValues>(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [serverError, setServerError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [honeypot, setHoneypot] = useState("");

  function update(field: keyof FormValues, value: string | boolean) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError("");
    const nextErrors: Partial<Record<keyof FormValues, string>> = {};
    if (!values.name.trim()) nextErrors.name = "Informe seu nome.";
    if (!/^\S+@\S+\.\S+$/.test(values.email)) nextErrors.email = "Informe um e-mail válido.";
    if (!values.phone.trim()) nextErrors.phone = "Informe um telefone para contato.";
    if (!values.city.trim()) nextErrors.city = "Informe sua cidade.";
    if (!values.specialty.trim()) nextErrors.specialty = "Informe sua principal especialidade.";
    if (!values.consent) nextErrors.consent = "Você precisa autorizar o uso dos dados para esta finalidade.";
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }
    setSaving(true);
    try {
      const response = await fetch("/api/cadastros", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...values, website: honeypot }) });
      const result = await response.json();
      if (!response.ok) {
        setServerError(result.error || "Não foi possível enviar o cadastro.");
        return;
      }
      setSubmitted(true);
    } catch {
      setServerError("Não foi possível conectar ao servidor. Tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  if (submitted) return <div className="form-success"><div className="success-icon"><Check size={24} /></div><h2>Cadastro recebido.</h2><p>Obrigado, {values.name.split(" ")[0]}. Seus dados entraram na fila de revisão inicial. Entraremos em contato pelo e-mail informado.</p><a href="/" className="text-link">Voltar para a busca <ArrowRight size={16} /></a></div>;

  return <form className="registration-form" onSubmit={submit} noValidate>
    <div className="form-heading"><h2>Entre na lista de lançamento</h2><p>Leva menos de 2 minutos. Não publicaremos seus dados sem confirmação.</p></div>
    <div className="form-grid"><Field label="Nome profissional" value={values.name} onChange={(value) => update("name", value)} error={errors.name} placeholder="Como você quer ser apresentado?" /><Field label="E-mail profissional" type="email" value={values.email} onChange={(value) => update("email", value)} error={errors.email} placeholder="voce@exemplo.com" /><Field label="WhatsApp ou telefone" value={values.phone} onChange={(value) => update("phone", value)} error={errors.phone} placeholder="(11) 99999 9999" /><Field label="Cidade" value={values.city} onChange={(value) => update("city", value)} error={errors.city} placeholder="São Paulo" /><Field label="Bairro ou região de atendimento" value={values.neighborhood} onChange={(value) => update("neighborhood", value)} placeholder="Exemplo: Tatuapé" /><Field label="Principal especialidade" value={values.specialty} onChange={(value) => update("specialty", value)} error={errors.specialty} placeholder="Exemplo: funcional" /><Field label="Número do CREF (opcional)" value={values.cref} onChange={(value) => update("cref", value)} placeholder="Você poderá confirmar depois" /></div><label className="website-field" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(event) => setHoneypot(event.target.value)} /></label>
    <label className={`consent ${errors.consent ? "has-error" : ""}`}><input type="checkbox" checked={values.consent} onChange={(event) => update("consent", event.target.checked)} /><span>Autorizo o Personal Trainer Brasil a usar estes dados para entrar em contato sobre o cadastro e a revisão do perfil. <a href="/privacidade">Saiba mais.</a></span></label>{errors.consent && <p className="field-error">{errors.consent}</p>}
    <button className="submit-button" type="submit" disabled={saving}>{saving ? "Enviando cadastro..." : <>Enviar meu cadastro <ArrowRight size={17} /></>}</button>{serverError && <p className="field-error form-server-error">{serverError}</p>}<p className="form-privacy"><ShieldCheck size={14} /> Seus dados ficam restritos à finalidade informada.</p>
  </form>;
}

function Field({ label, value, onChange, error, placeholder, type = "text" }: { label: string; value: string; onChange: (value: string) => void; error?: string; placeholder: string; type?: string }) { return <label className="field"><span>{label}</span><input type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} aria-invalid={Boolean(error)} />{error && <small className="field-error">{error}</small>}</label>; }
