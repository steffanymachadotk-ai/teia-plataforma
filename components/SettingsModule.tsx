"use client";

import { useEffect, useState } from "react";
import { Building2, SlidersHorizontal, Accessibility, Save } from "lucide-react";

type Settings = {
  platformProfile: { name: string; description: string; institution: string };
  preferences: { notifications: boolean; emailUpdates: boolean; language: string };
  accessibility: { largeText: boolean; highContrast: boolean; reduceMotion: boolean };
  updatedAt?: string;
};
const initial: Settings = {
  platformProfile: { name: "TEIA", description: "Plataforma inteligente de aprendizagem inclusiva", institution: "" },
  preferences: { notifications: true, emailUpdates: false, language: "pt-BR" },
  accessibility: { largeText: false, highContrast: false, reduceMotion: false },
};
const sections = [
  { key: "platformProfile", title: "Perfil da plataforma", description: "Identidade e informações gerais do seu espaço.", icon: Building2 },
  { key: "preferences", title: "Preferências", description: "Personalize como deseja utilizar a TEIA.", icon: SlidersHorizontal },
  { key: "accessibility", title: "Acessibilidade", description: "Adapte a experiência às suas necessidades.", icon: Accessibility },
] as const;

export default function SettingsModule() {
  const [settings, setSettings] = useState<Settings>(initial);
  const [active, setActive] = useState<keyof Settings>("platformProfile");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    document.documentElement.classList.toggle("teia-large-text", settings.accessibility.largeText);
    document.documentElement.classList.toggle("teia-high-contrast", settings.accessibility.highContrast);
    document.documentElement.classList.toggle("teia-reduce-motion", settings.accessibility.reduceMotion);
  }, [settings.accessibility]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/settings", { cache: "no-store" })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Não foi possível carregar as configurações.");
        return data.settings as Partial<Settings>;
      })
      .then(data => { if (!cancelled) setSettings({ ...initial, ...data, platformProfile: { ...initial.platformProfile, ...data.platformProfile }, preferences: { ...initial.preferences, ...data.preferences }, accessibility: { ...initial.accessibility, ...data.accessibility } }); })
      .catch(err => { if (!cancelled) setError(err instanceof Error ? err.message : "Erro ao carregar configurações."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  async function save(section: "platformProfile" | "preferences" | "accessibility") {
    setSaving(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/settings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ [section]: settings[section] }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível salvar.");
      setSettings(current => ({ ...current, ...data.settings }));
      setNotice("Configurações salvas com sucesso.");
    } catch (err) { setError(err instanceof Error ? err.message : "Erro ao salvar configurações."); }
    finally { setSaving(false); }
  }

  const inputStyle = { width: "100%", padding: "13px 15px", borderRadius: 12, border: "1px solid #e7e2f0", background: "#fff", color: "#211c3a", fontSize: 14, outline: "none" } as const;
  const labelStyle = { display: "block", marginBottom: 8, fontSize: 12, fontWeight: 700, color: "#625d76" } as const;
  const toggle = (title: string, description: string, checked: boolean, onChange: (value: boolean) => void) => (
    <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, padding: "17px 0", borderBottom: "1px solid #f0edf5", cursor: "pointer" }}>
      <span><strong style={{ display: "block", color: "#302a48", fontSize: 13 }}>{title}</strong><small style={{ color: "#918ba3", fontSize: 11 }}>{description}</small></span>
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} style={{ width: 19, height: 19, accentColor: "#7957d5" }} />
    </label>
  );

  return <div className="teia-module-page">
    <div className="teia-module-welcome"><div className="teia-module-icon"><SlidersHorizontal size={26}/></div><span className="teia-eyebrow">ADMINISTRAÇÃO</span><h1>Configurações</h1><p>Gerencie a identidade, as preferências e a acessibilidade do seu espaço TEIA.</p></div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))", gap: 16, marginBottom: 24 }}>
      {sections.map(({key,title,description,icon:Icon}) => <button key={key} type="button" onClick={() => { setActive(key); setNotice(""); setError(""); }} aria-pressed={active===key} className="teia-module-card" style={{ textAlign: "left", cursor: "pointer", minHeight: 150, borderColor: active===key ? "#b9a8ec" : undefined, background: active===key ? "#faf8ff" : "#fff" }}><div className="teia-module-card-top"><div className="teia-module-card-symbol"><Icon size={20}/></div><span style={{ color: "#7957d5" }}>Abrir →</span></div><h3>{title}</h3><p>{description}</p></button>)}
    </div>
    <section className="teia-panel" style={{ maxWidth: 850 }}>
      {loading ? <p>Carregando configurações...</p> : <>
        <div className="teia-panel-header"><div><h2>{sections.find(s=>s.key===active)?.title}</h2><p>As alterações são privadas da sua conta e ficam salvas no PostgreSQL.</p></div></div>
        {active === "platformProfile" && <div style={{ display: "grid", gap: 18 }}>
          <div><label style={labelStyle}>Nome da plataforma</label><input style={inputStyle} maxLength={100} value={settings.platformProfile.name} onChange={e=>setSettings(s=>({...s,platformProfile:{...s.platformProfile,name:e.target.value}}))}/></div>
          <div><label style={labelStyle}>Descrição</label><textarea style={{...inputStyle,minHeight:100,resize:"vertical"}} maxLength={500} value={settings.platformProfile.description} onChange={e=>setSettings(s=>({...s,platformProfile:{...s.platformProfile,description:e.target.value}}))}/></div>
          <div><label style={labelStyle}>Instituição</label><input style={inputStyle} maxLength={180} value={settings.platformProfile.institution} onChange={e=>setSettings(s=>({...s,platformProfile:{...s.platformProfile,institution:e.target.value}}))} placeholder="Nome da instituição (opcional)"/></div>
        </div>}
        {active === "preferences" && <div>
          {toggle("Notificações na plataforma","Receber avisos e atualizações importantes.",settings.preferences.notifications,v=>setSettings(s=>({...s,preferences:{...s.preferences,notifications:v}})))}
          {toggle("Atualizações por e-mail","Permitir comunicações sobre novidades da TEIA.",settings.preferences.emailUpdates,v=>setSettings(s=>({...s,preferences:{...s.preferences,emailUpdates:v}})))}
          <div style={{ marginTop: 18 }}><label style={labelStyle}>Idioma</label><select style={inputStyle} value={settings.preferences.language} onChange={e=>setSettings(s=>({...s,preferences:{...s.preferences,language:e.target.value}}))}><option value="pt-BR">Português (Brasil)</option></select></div>
        </div>}
        {active === "accessibility" && <div>
          {toggle("Texto ampliado","Aumenta o tamanho do texto na área de trabalho.",settings.accessibility.largeText,v=>setSettings(s=>({...s,accessibility:{...s.accessibility,largeText:v}})))}
          {toggle("Alto contraste","Reforça o contraste de textos, bordas e controles.",settings.accessibility.highContrast,v=>setSettings(s=>({...s,accessibility:{...s.accessibility,highContrast:v}})))}
          {toggle("Reduzir animações","Reduz transições e movimentos decorativos.",settings.accessibility.reduceMotion,v=>setSettings(s=>({...s,accessibility:{...s.accessibility,reduceMotion:v}})))}
        </div>}
        {error && <p role="alert" style={{ color: "#b42318", marginTop: 18 }}>{error}</p>}
        {notice && <p role="status" style={{ color: "#16856f", marginTop: 18 }}>{notice}</p>}
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 24 }}><button type="button" className="teia-module-action" disabled={saving} onClick={()=>void save(active as "platformProfile"|"preferences"|"accessibility")} style={{ margin: 0, opacity: saving ? .7 : 1 }}><Save size={16}/>{saving ? "Salvando..." : "Salvar alterações"}</button></div>
      </>}
    </section>
  </div>;
}
