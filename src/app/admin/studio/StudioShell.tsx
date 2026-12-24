"use client";

import { useState } from "react";
import {
  AlertCircle,
  Bell,
  Check,
  ChevronDown,
  Eye,
  FileText,
  GripVertical,
  LayoutDashboard,
  Monitor,
  Palette,
  PanelsTopLeft,
  Plus,
  Rocket,
  Save,
  Search,
  Settings2,
  Smartphone,
  Tablet,
  UsersRound,
} from "lucide-react";
import TrustBadge from "@/components/TrustBadge";

const navigation = [
  { id: "overview", label: "Visão geral", icon: LayoutDashboard },
  { id: "profiles", label: "Perfis", icon: UsersRound },
  { id: "pages", label: "Páginas", icon: PanelsTopLeft },
  { id: "components", label: "Componentes", icon: FileText },
  { id: "theme", label: "Tema", icon: Palette },
];

const blocks = [
  { name: "Hero de descoberta", description: "Busca por localização e objetivo" },
  { name: "Resultados do diretório", description: "Cards conectados ao catálogo" },
  { name: "Como funciona", description: "Três passos de orientação" },
  { name: "Bloco de confiança", description: "Critérios e transparência" },
];

type SectionId = (typeof navigation)[number]["id"];
type Viewport = "desktop" | "tablet" | "mobile";

export default function StudioShell() {
  const [activeSection, setActiveSection] = useState<SectionId>("pages");
  const [viewport, setViewport] = useState<Viewport>("desktop");
  const [inspectorTab, setInspectorTab] = useState<"content" | "design" | "trust">("content");
  const [saved, setSaved] = useState(false);
  const [selectedBlock, setSelectedBlock] = useState("Hero de descoberta");

  const currentSection = navigation.find((item) => item.id === activeSection) || navigation[2];
  const SectionIcon = currentSection.icon;

  function saveDraft() {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2400);
  }

  return (
    <main className="studio-app">
      <aside className="studio-sidebar">
        <a href="/" className="studio-brand" aria-label="Voltar para Personal Trainer Brasil">
          <span className="brand-mark">PT</span>
          <span>studio<b>.br</b></span>
        </a>
        <div className="studio-workspace-switcher">
          <span className="workspace-avatar">PB</span>
          <span><strong>Personal Trainer Brasil</strong><small>Diretório nacional</small></span>
          <ChevronDown size={15} />
        </div>
        <nav className="studio-nav" aria-label="Navegação do Studio">
          <p>Workspace</p>
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <button className={activeSection === item.id ? "active" : ""} key={item.id} onClick={() => setActiveSection(item.id)}>
                <Icon size={17} /> <span>{item.label}</span>
                {item.id === "profiles" && <em>3</em>}
              </button>
            );
          })}
        </nav>
        <div className="studio-sidebar-footer">
          <div className="studio-health"><span><Check size={13} /></span><p><strong>Base saudável</strong><small>Última verificação há 4 min</small></p></div>
          <a href="/admin"><Settings2 size={16} /> Administração</a>
        </div>
      </aside>

      <section className="studio-main">
        <header className="studio-topbar">
          <div className="studio-breadcrumb"><SectionIcon size={16} /><span>{currentSection.label}</span><ChevronDown size={14} /></div>
          <div className="studio-top-actions">
            <button className="studio-icon-button" aria-label="Buscar no Studio"><Search size={17} /></button>
            <button className="studio-icon-button" aria-label="Notificações"><Bell size={17} /><i /></button>
            <div className="studio-user"><span>AB</span><b>Admin</b><ChevronDown size={14} /></div>
          </div>
        </header>

        <div className="studio-content">
          {activeSection === "pages" ? (
            <>
              <div className="studio-page-heading">
                <div><p className="studio-eyebrow">Páginas / Home</p><h1>Designer de páginas</h1><p>Monte experiências de descoberta com blocos conectados ao diretório.</p></div>
                <div className="studio-heading-actions"><span className="studio-draft-status"><i /> Rascunho não publicado</span><button className="studio-secondary-button" onClick={() => window.open("/", "_blank")}><Eye size={16} /> Visualizar</button><button className="studio-primary-button" onClick={saveDraft}>{saved ? <><Check size={16} /> Salvo</> : <><Save size={16} /> Salvar rascunho</>}</button></div>
              </div>
              <div className="studio-builder">
                <section className="studio-canvas-column">
                  <div className="studio-canvas-toolbar"><div className="viewport-switcher" aria-label="Tamanho do preview">{([["desktop", Monitor], ["tablet", Tablet], ["mobile", Smartphone]] as const).map(([id, Icon]) => <button key={id} className={viewport === id ? "active" : ""} onClick={() => setViewport(id)} aria-label={`Preview ${id}`}><Icon size={15} /></button>)}</div><span><span className="live-dot" /> Preview ao vivo</span><button className="studio-zoom">100% <ChevronDown size={13} /></button></div>
                  <div className={`studio-canvas studio-${viewport}`}>
                    <div className="preview-site-header"><span className="preview-brand"><b>PT</b> personal<span>trainer</span><em>.br</em></span><span className="preview-nav">Como funciona&nbsp;&nbsp;&nbsp; Segurança</span><span className="preview-cta">Cadastre seu perfil</span></div>
                    <div className="preview-announcement">Perfis em fase de verificação inicial&nbsp; · &nbsp;Conheça os critérios</div>
                    <button className={`preview-block preview-hero-block ${selectedBlock === "Hero de descoberta" ? "selected" : ""}`} onClick={() => setSelectedBlock("Hero de descoberta")}><span className="preview-block-label">Hero de descoberta <GripVertical size={14} /></span><span className="preview-eyebrow">Encontre o treino que combina com você</span><strong>Seu próximo treino começa<br />com a pessoa certa.</strong><p>Compare profissionais por objetivo, bairro e formato de atendimento.</p><span className="preview-search"><span>⌖ Onde você treina?</span><span>◉ Qual é o seu objetivo?</span><b>Buscar profissionais</b></span><span className="preview-art-orb" /></button>
                    <div className="preview-route"><span>01</span> Encontre por bairro <span>→</span> <span>02</span> Compare por objetivo <span>→</span> <span>03</span> Comece a conversa</div>
                    <button className={`preview-block preview-results-block ${selectedBlock === "Resultados do diretório" ? "selected" : ""}`} onClick={() => setSelectedBlock("Resultados do diretório")}><span className="preview-block-label">Resultados do diretório <GripVertical size={14} /></span><div><small>PARA COMEÇAR</small><h2>Profissionais perto de você</h2></div><div className="preview-card-grid"><PreviewCard name="Mariana Alves" location="Tatuapé, São Paulo" tone="coral" /><PreviewCard name="Rafael Mendes" location="Pinheiros, São Paulo" tone="blue" /><PreviewCard name="Camila Rocha" location="Vila Mariana, São Paulo" tone="green" /></div></button>
                    <button className={`preview-block preview-trust-block ${selectedBlock === "Bloco de confiança" ? "selected" : ""}`} onClick={() => setSelectedBlock("Bloco de confiança")}><span className="preview-block-label">Bloco de confiança <GripVertical size={14} /></span><ShieldMini /><div><strong>Informação clara antes do primeiro contato.</strong><p>Os selos mostram o que já foi conferido.</p></div></button>
                  </div>
                </section>

                <aside className="studio-inspector">
                  <div className="inspector-heading"><div><span>Bloco selecionado</span><h2>{selectedBlock}</h2></div><button aria-label="Mais opções"><ChevronDown size={16} /></button></div>
                  <div className="inspector-tabs">{(["content", "design", "trust"] as const).map((tab) => <button className={inspectorTab === tab ? "active" : ""} key={tab} onClick={() => setInspectorTab(tab)}>{tab === "content" ? "Conteúdo" : tab === "design" ? "Design" : "Confiança"}</button>)}</div>
                  {inspectorTab === "content" && <div className="inspector-fields"><label><span>Título</span><textarea defaultValue={selectedBlock === "Hero de descoberta" ? "Seu próximo treino começa com a pessoa certa." : selectedBlock} /></label><label><span>Descrição</span><textarea defaultValue="Compare profissionais por objetivo, bairro e formato de atendimento." /></label><label><span>Fonte dos dados</span><button className="select-control">Perfis publicados <ChevronDown size={15} /></button></label><label className="toggle-row"><span><strong>Mostrar contagem</strong><small>Exibe quantos perfis correspondem à busca.</small></span><input type="checkbox" defaultChecked /></label></div>}
                  {inspectorTab === "design" && <div className="inspector-fields"><label><span>Alinhamento</span><div className="segmented-control"><button className="active">Esquerda</button><button>Centro</button></div></label><label><span>Espaçamento</span><button className="select-control">Confortável <ChevronDown size={15} /></button></label><label><span>Variante visual</span><button className="select-control">Editorial claro <ChevronDown size={15} /></button></label><div className="inspector-note"><Palette size={16} /><p>O bloco usa os tokens do tema Personal Trainer Brasil. Alterações globais ficam em Tema.</p></div></div>}
                  {inspectorTab === "trust" && <div className="inspector-fields"><div className="trust-preview"><TrustBadge level="verified" /><TrustBadge level="claimed" /><TrustBadge level="informed" /></div><label><span>Nível mínimo para exibir</span><button className="select-control">Perfil informado <ChevronDown size={15} /></button></label><label className="toggle-row"><span><strong>Exibir data de conferência</strong><small>Ajuda o usuário a avaliar a atualidade.</small></span><input type="checkbox" defaultChecked /></label><div className="inspector-warning"><AlertCircle size={16} /><p>Um selo só pode aparecer quando existir uma evidência vinculada ao perfil.</p></div></div>}
                  <div className="inspector-footer"><button className="move-block"><GripVertical size={15} /> Mover bloco</button><button className="delete-block">Remover</button></div>
                </aside>
              </div>
            </>
          ) : <StudioOverview section={activeSection} onOpenPages={() => setActiveSection("pages")} />}
        </div>
      </section>
    </main>
  );
}

function PreviewCard({ name, location, tone }: { name: string; location: string; tone: string }) {
  return <div className="preview-trainer-card"><span className={`preview-avatar ${tone}`}>{name.split(" ").map((part) => part[0]).join("")}</span><span><strong>{name}</strong><small>{location}</small><em>Emagrecimento · CREF conferido</em></span></div>;
}

function ShieldMini() {
  return <span className="preview-shield"><Check size={16} /></span>;
}

function StudioOverview({ section, onOpenPages }: { section: SectionId; onOpenPages: () => void }) {
  const title = navigation.find((item) => item.id === section)?.label || "Visão geral";
  return <div className="studio-overview"><div className="studio-page-heading"><div><p className="studio-eyebrow">Workspace</p><h1>{title}</h1><p>O próximo passo para transformar o diretório em uma experiência de escolha confiável.</p></div><button className="studio-primary-button" onClick={onOpenPages}><PanelsTopLeft size={16} /> Abrir designer</button></div><div className="studio-kpis"><article><span className="kpi-icon coral"><UsersRound size={17} /></span><strong>3</strong><small>Perfis publicados</small><em>Dados de demonstração</em></article><article><span className="kpi-icon mint"><Rocket size={17} /></span><strong>1</strong><small>Página em rascunho</small><em>Home do diretório</em></article><article><span className="kpi-icon sky"><AlertCircle size={17} /></span><strong>2</strong><small>Alertas de confiança</small><em>Revisar antes de publicar</em></article></div><div className="studio-overview-grid"><section className="studio-panel"><div className="studio-panel-heading"><div><span>Próximas ações</span><h2>O que precisa de atenção</h2></div><button>Ver tudo</button></div><div className="studio-action-row"><span className="action-symbol warning"><AlertCircle size={16} /></span><div><strong>Conectar aprovação ao perfil público</strong><small>O status aprovado ainda não publica automaticamente.</small></div><span className="action-state">Produto</span></div><div className="studio-action-row"><span className="action-symbol success"><Check size={16} /></span><div><strong>Tokens visuais restaurados</strong><small>A fundação de cor e tipografia está ativa.</small></div><span className="action-state done">Feito</span></div></section><section className="studio-panel studio-quick-start"><span>Comece pelo canvas</span><h2>Construa uma página que ajuda a escolher.</h2><p>Selecione um bloco para editar conteúdo, design e regras de confiança em um só lugar.</p><button onClick={onOpenPages}>Editar a Home <PanelsTopLeft size={15} /></button></section></div></div>;
}
