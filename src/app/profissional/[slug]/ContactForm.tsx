"use client";

import { FormEvent, useState } from "react";
import { Check, MessageCircle, ShieldCheck } from "lucide-react";

type ContactFormProps = { slug: string; trainerName: string };

export default function ContactForm({ slug, trainerName }: ContactFormProps) {
  const [values, setValues] = useState({ name: "", email: "", phone: "", message: `Olá, ${trainerName}! Quero saber mais sobre seus treinos.`, consent: false });
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function update(field: keyof typeof values, value: string | boolean) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setSaving(true);
    try {
      const response = await fetch("/api/contatos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug, ...values }) });
      const result = await response.json();
      if (!response.ok) { setError(result.error || "Não foi possível enviar sua solicitação."); return; }
      setWhatsappUrl(result.whatsappUrl || null); setSent(true);
    } catch { setError("Não foi possível conectar ao servidor. Tente novamente."); } finally { setSaving(false); }
  }

  if (sent) return <div className="contact-success"><span><Check size={18} /></span><strong>Solicitação enviada.</strong><p>O profissional recebeu seu pedido de contato. Aguarde o retorno pelo canal informado.</p>{whatsappUrl && <a className="whatsapp-button" href={whatsappUrl} target="_blank" rel="noreferrer"><MessageCircle size={16} /> Continuar no WhatsApp</a>}</div>;

  return <form className="contact-form" onSubmit={submit}><div className="contact-form-heading"><MessageCircle size={18} /><div><strong>Solicitar uma conversa</strong><small>Envie seu objetivo e o melhor canal para retorno.</small></div></div><label className="field"><span>Seu nome</span><input value={values.name} onChange={(event) => update("name", event.target.value)} placeholder="Como podemos chamar você?" /></label><label className="field"><span>E-mail</span><input type="email" value={values.email} onChange={(event) => update("email", event.target.value)} placeholder="voce@exemplo.com" /></label><label className="field"><span>WhatsApp ou telefone</span><input value={values.phone} onChange={(event) => update("phone", event.target.value)} placeholder="(11) 99999 9999" /></label><label className="field"><span>O que você procura?</span><textarea value={values.message} onChange={(event) => update("message", event.target.value)} /></label><label className="consent"><input type="checkbox" checked={values.consent} onChange={(event) => update("consent", event.target.checked)} /><span>Autorizo o compartilhamento desta solicitação com o profissional. <a href="/privacidade">Privacidade</a></span></label><button className="submit-button" type="submit" disabled={saving}>{saving ? "Enviando..." : "Enviar solicitação"}</button>{error && <p className="field-error">{error}</p>}<p className="form-privacy"><ShieldCheck size={14} /> Sem compromisso e com finalidade específica.</p></form>;
}
