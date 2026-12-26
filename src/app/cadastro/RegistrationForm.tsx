"use client";

import { FormEvent, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ImagePlus, ShieldCheck } from "lucide-react";

const initial = { name: "", email: "", phone: "", city: "", neighborhood: "", specialty: "", goals: "", format: "", priceAmount: "", pricePeriod: "sessão", availability: "", photoUrl: "", cref: "", bio: "", whatsappOptIn: false, consent: false };
type FormValues = typeof initial;
const steps = ["Identidade", "Atendimento", "Apresentação", "Revisão"];

export default function RegistrationForm() {
  const [values, setValues] = useState<FormValues>(initial);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [serverError, setServerError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [honeypot, setHoneypot] = useState("");

  function update(field: keyof FormValues, value: string | boolean) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function validateCurrentStep() {
    const nextErrors: Partial<Record<keyof FormValues, string>> = {};
    if (step === 0) {
      if (!values.name.trim()) nextErrors.name = "Informe seu nome.";
      if (!/^\S+@\S+\.\S+$/.test(values.email)) nextErrors.email = "Informe um e-mail válido.";
      if (!values.phone.trim()) nextErrors.phone = "Informe um telefone para contato.";
      if (!values.city.trim()) nextErrors.city = "Informe sua cidade.";
    }
    if (step === 1) {
      if (!values.specialty.trim()) nextErrors.specialty = "Informe sua principal especialidade.";
      if (!values.format) nextErrors.format = "Escolha um formato de atendimento.";
      if (values.priceAmount && (!Number.isInteger(Number(values.priceAmount)) || Number(values.priceAmount) < 1 || Number(values.priceAmount) > 100000)) nextErrors.priceAmount = "Informe um valor entre R$ 1 e R$ 100.000.";
      if (values.photoUrl && !/^https:\/\//i.test(values.photoUrl)) nextErrors.photoUrl = "Informe uma URL segura que comece com https://.";
      if (values.bio.length > 500) nextErrors.bio = "A apresentação deve ter até 500 caracteres.";
    }
    if (step === 3 && !values.consent) nextErrors.consent = "Você precisa autorizar o uso dos dados para esta finalidade.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function nextStep() {
    if (validateCurrentStep()) setStep((current) => Math.min(current + 1, steps.length - 1));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validateCurrentStep()) return;
    setServerError(""); setSaving(true);
    try {
      const response = await fetch("/api/cadastros", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...values, priceAmount: values.priceAmount ? Number(values.priceAmount) : undefined, goals: values.goals.split(",").map((goal) => goal.trim()).filter(Boolean), website: honeypot }) });
      const result = await response.json();
      if (!response.ok) { setServerError(result.error || "Não foi possível enviar o cadastro."); return; }
      setSubmitted(true);
    } catch { setServerError("Não foi possível conectar ao servidor. Tente novamente."); } finally { setSaving(false); }
  }

  const profilePreview = useMemo(() => ({ initials: values.name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "PT", name: values.name || "Seu nome profissional", specialty: values.specialty || "Sua especialidade", location: [values.neighborhood, values.city].filter(Boolean).join(", ") || "Sua região", format: values.format || "Formato de atendimento", price: values.priceAmount ? `A partir de R$ ${values.priceAmount}` : "Preço a informar" }), [values]);

  if (submitted) return <div className="form-success"><div className="success-icon"><Check size={24} /></div><h2>Cadastro recebido.</h2><p>Obrigado, {values.name.split(" ")[0]}. Seus dados entraram na fila de revisão inicial. Vamos montar seu perfil com essas informações.</p><a href="/" className="text-link">Voltar para a busca <ArrowRight size={16} /></a></div>;

  return <form className="registration-form registration-wizard" onSubmit={submit} noValidate>
    <div className="form-heading"><div className="wizard-heading-row"><div><h2>Monte seu perfil</h2><p>Preencha em etapas. Você poderá revisar tudo antes do envio.</p></div><span>{step + 1}/{steps.length}</span></div><div className="wizard-progress" aria-label={`Etapa ${step + 1} de ${steps.length}`}>{steps.map((label, index) => <span key={label} className={index <= step ? "active" : ""}><i />{label}</span>)}</div></div>
    {step === 0 && <div className="form-grid"><Field label="Nome profissional" value={values.name} onChange={(value) => update("name", value)} error={errors.name} placeholder="Como você quer ser apresentado?" /><Field label="E-mail profissional" type="email" value={values.email} onChange={(value) => update("email", value)} error={errors.email} placeholder="voce@exemplo.com" /><Field label="WhatsApp ou telefone" value={values.phone} onChange={(value) => update("phone", value)} error={errors.phone} placeholder="(11) 99999 9999" /><Field label="Cidade" value={values.city} onChange={(value) => update("city", value)} error={errors.city} placeholder="São Paulo" /><Field label="Bairro ou região de atendimento" value={values.neighborhood} onChange={(value) => update("neighborhood", value)} placeholder="Exemplo: Tatuapé" /></div>}
    {step === 1 && <div className="form-grid"><Field label="Principal especialidade" value={values.specialty} onChange={(value) => update("specialty", value)} error={errors.specialty} placeholder="Exemplo: funcional" /><Field label="Objetivos separados por vírgula" value={values.goals} onChange={(value) => update("goals", value)} placeholder="Emagrecimento, iniciantes" /><SelectField label="Formato de atendimento" value={values.format} onChange={(value) => update("format", value)} error={errors.format} options={["Presencial", "Online", "Presencial e online"]} /><Field label="Disponibilidade" value={values.availability} onChange={(value) => update("availability", value)} placeholder="Manhã, tarde e noite" /><Field label="Preço por sessão" type="number" value={values.priceAmount} onChange={(value) => update("priceAmount", value)} error={errors.priceAmount} placeholder="Exemplo: 100" /><SelectField label="Período do preço" value={values.pricePeriod} onChange={(value) => update("pricePeriod", value)} options={["sessão", "mês", "hora"]} /><label className="consent wizard-check"><input type="checkbox" checked={values.whatsappOptIn} onChange={(event) => update("whatsappOptIn", event.target.checked)} /><span>Autorizo exibir um botão de WhatsApp no meu perfil quando este canal estiver disponível.</span></label></div>}
    {step === 2 && <div className="wizard-profile-step"><label className="field"><span>Apresentação do seu trabalho</span><textarea className="profile-bio-input" maxLength={500} value={values.bio} onChange={(event) => update("bio", event.target.value)} placeholder="Conte como você trabalha e para quem seu treino é indicado." aria-invalid={Boolean(errors.bio)} /><small>{values.bio.length}/500 caracteres</small>{errors.bio && <small className="field-error">{errors.bio}</small>}</label><Field label="URL HTTPS da foto de perfil" value={values.photoUrl} onChange={(value) => update("photoUrl", value)} error={errors.photoUrl} placeholder="https://seusite.com/foto.jpg" /><div className="photo-preview"><ImagePlus size={17} /><span>{values.photoUrl ? "A foto será validada antes da publicação." : "Adicione uma URL de foto para completar seu perfil."}</span>{values.photoUrl && <img src={values.photoUrl} alt="Prévia da foto do perfil" />}</div><Field label="Número do CREF (opcional)" value={values.cref} onChange={(value) => update("cref", value)} placeholder="Você poderá confirmar depois" /></div>}
    {step === 3 && <div className="wizard-review"><div className="profile-preview-card"><div className="preview-avatar-large">{profilePreview.initials}</div><div><strong>{profilePreview.name}</strong><small>{profilePreview.location}</small><p>{profilePreview.specialty}</p><span>{profilePreview.format} · {profilePreview.price}</span></div></div><div className="review-list"><ReviewRow label="Atendimento" value={`${profilePreview.format} · ${values.availability || "A confirmar"}`} /><ReviewRow label="Especialidade" value={profilePreview.specialty} /><ReviewRow label="CREF" value={values.cref || "Informado pelo profissional"} /></div><label className={`consent ${errors.consent ? "has-error" : ""}`}><input type="checkbox" checked={values.consent} onChange={(event) => update("consent", event.target.checked)} /><span>Autorizo o Personal Trainer Brasil a usar estes dados para publicar meu perfil após revisão e entrar em contato sobre o cadastro. <a href="/privacidade">Saiba mais.</a></span></label>{errors.consent && <p className="field-error">{errors.consent}</p>}</div>}
    <label className="website-field" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(event) => setHoneypot(event.target.value)} /></label>
    <div className="wizard-actions">{step > 0 && <button className="wizard-back" type="button" onClick={() => setStep((current) => current - 1)}><ArrowLeft size={16} /> Voltar</button>}{step < steps.length - 1 ? <button className="submit-button" type="button" onClick={nextStep}>Continuar <ArrowRight size={17} /></button> : <button className="submit-button" type="submit" disabled={saving}>{saving ? "Enviando perfil..." : <>Enviar para revisão <ArrowRight size={17} /></>}</button>}</div>{serverError && <p className="field-error form-server-error">{serverError}</p>}<p className="form-privacy"><ShieldCheck size={14} /> Seus dados ficam restritos à finalidade informada.</p>
  </form>;
}

function Field({ label, value, onChange, error, placeholder, type = "text" }: { label: string; value: string; onChange: (value: string) => void; error?: string; placeholder: string; type?: string }) { return <label className="field"><span>{label}</span><input type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} aria-invalid={Boolean(error)} />{error && <small className="field-error">{error}</small>}</label>; }
function SelectField({ label, value, onChange, error, options }: { label: string; value: string; onChange: (value: string) => void; error?: string; options: string[] }) { return <label className="field"><span>{label}</span><select value={value} onChange={(event) => onChange(event.target.value)} aria-invalid={Boolean(error)}><option value="">Escolha uma opção</option>{options.map((option) => <option key={option}>{option}</option>)}</select>{error && <small className="field-error">{error}</small>}</label>; }
function ReviewRow({ label, value }: { label: string; value: string }) { return <div className="review-row"><span>{label}</span><strong>{value}</strong></div>; }
