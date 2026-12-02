"use client";

import { useState } from "react";
import { Brain, Sparkles, LoaderCircle, ShieldCheck, Lightbulb, BookOpen, AlertCircle, CheckCircle2, RefreshCw } from "lucide-react";

type Analysis = {
  sintese?: string;
  pontos_atencao?: string[];
  adaptacao_proposta?: string;
  etapas?: string[];
  recursos?: string[];
  justificativa_pedagogica?: string;
  verificacao_aprendizagem?: string;
  cuidados?: string[];
};

const initialForm = {
  subject: "",
  grade: "",
  objective: "",
  activity: "",
  barrier: "",
  preferredFormat: "",
};

const fields = [
  ["subject", "Componente curricular *", "Ex.: Ciências, Matemática, Língua Portuguesa"],
  ["grade", "Etapa ou turma *", "Ex.: 5º ano do Ensino Fundamental"],
  ["objective", "Objetivo de aprendizagem *", "O que os estudantes deverão aprender?"],
  ["activity", "Atividade original *", "Descreva a atividade, instruções e materiais."],
  ["barrier", "Necessidade ou barreira observada *", "Ex.: instruções longas, necessidade de apoio visual..."],
] as const;

export default function TeiaIntelligenceModule() {
  const [form, setForm] = useState(initialForm);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setAnalysis(null);

    try {
      const response = await fetch("/api/intelligence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível gerar a análise.");
      setAnalysis(data.analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocorreu um erro inesperado.");
    } finally {
      setLoading(false);
    }
  }

  const card: React.CSSProperties = {
    background: "#fff",
    border: "1px solid #ebe7f2",
    borderRadius: 18,
    padding: 22,
  };
  const input: React.CSSProperties = {
    width: "100%",
    padding: "13px 14px",
    borderRadius: 11,
    border: "1px solid #e6e1ef",
    background: "#fff",
    color: "#211c3a",
    fontSize: 13,
  };
  const label: React.CSSProperties = {
    display: "block",
    fontSize: 12,
    fontWeight: 700,
    color: "#625d76",
    marginBottom: 8,
  };

  return (
    <div style={{ display: "grid", gap: 20, paddingTop: 8 }}>
      <section style={{ ...card, background: "linear-gradient(130deg,#fff,#f1edff 75%,#eafaf7)", padding: 30 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9, color: "#7957d5", fontSize: 10, fontWeight: 800, letterSpacing: 2 }}>
          <Sparkles size={15} /> INTELIGÊNCIA PEDAGÓGICA
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 15 }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontSize: 36, color: "#211c3a", margin: "0 0 9px" }}>
              TEIA <span style={{ color: "#7957d5" }}>Intelligence</span>
            </h1>
            <p style={{ color: "#716b86", fontSize: 14, lineHeight: 1.8, margin: 0 }}>
              Analise atividades e receba estratégias para ampliar a participação e a aprendizagem.
            </p>
          </div>
          <Brain size={54} color="#7957d5" />
        </div>
      </section>

      <section style={card}>
        <h2 style={{ fontSize: 19, color: "#211c3a", margin: "0 0 6px" }}>Preparar análise pedagógica</h2>
        <p style={{ fontSize: 12, color: "#89839a", margin: "0 0 20px" }}>
          Preencha o contexto para gerar recomendações relevantes.
        </p>
        <form onSubmit={handleSubmit} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))", gap: 16 }}>
          {fields.map(([key, title, placeholder]) => (
            <div key={key} style={{ gridColumn: ["objective", "activity", "barrier"].includes(key) ? "1 / -1" : undefined }}>
              <label style={label} htmlFor={key}>{title}</label>
              {["objective", "activity", "barrier"].includes(key) ? (
                <textarea
                  id={key}
                  required
                  rows={key === "activity" ? 4 : 2}
                  value={form[key]}
                  onChange={(event) => setForm({ ...form, [key]: event.target.value })}
                  placeholder={placeholder}
                  style={{ ...input, resize: "vertical" }}
                />
              ) : (
                <input
                  id={key}
                  required
                  value={form[key]}
                  onChange={(event) => setForm({ ...form, [key]: event.target.value })}
                  placeholder={placeholder}
                  style={input}
                />
              )}
            </div>
          ))}
          <div style={{ gridColumn: "1 / -1" }}>
            <label style={label} htmlFor="preferredFormat">Formato preferido (opcional)</label>
            <select
              id="preferredFormat"
              value={form.preferredFormat}
              onChange={(event) => setForm({ ...form, preferredFormat: event.target.value })}
              style={input}
            >
              <option value="">Deixe a IA sugerir</option>
              <option>Visual e ilustrado</option>
              <option>Oral e auditivo</option>
              <option>Prático e manipulável</option>
              <option>Texto simples e organizado</option>
              <option>Multissensorial</option>
            </select>
          </div>
          <div style={{ gridColumn: "1 / -1", padding: 12, borderRadius: 11, background: "#f7f5fc", fontSize: 11, color: "#716b86", lineHeight: 1.6 }}>
            <ShieldCheck size={14} style={{ display: "inline", verticalAlign: "middle", marginRight: 6 }} />
            Não informe nomes, diagnósticos ou dados identificáveis de estudantes. As recomendações devem ser revisadas pelo educador.
          </div>
          {error && (
            <div role="alert" style={{ gridColumn: "1 / -1", color: "#b64250", fontSize: 12 }}>
              <AlertCircle size={15} style={{ display: "inline", verticalAlign: "middle", marginRight: 6 }} />{error}
            </div>
          )}
          <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end", gap: 10, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => { setForm(initialForm); setAnalysis(null); setError(""); }}
              style={{ padding: "12px 16px", borderRadius: 11, border: "1px solid #e6e1ef", background: "#fff", color: "#625d76", cursor: "pointer" }}
            >
              Limpar
            </button>
            <button
              disabled={loading}
              type="submit"
              style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "12px 18px", border: 0, borderRadius: 11, background: "#7957d5", color: "#fff", fontWeight: 700, cursor: loading ? "wait" : "pointer" }}
            >
              {loading ? <><LoaderCircle size={16} /> Analisando...</> : <><Sparkles size={16} /> Gerar análise com IA</>}
            </button>
          </div>
        </form>
      </section>

      {analysis && (
        <section aria-live="polite" style={{ display: "grid", gap: 13 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ fontSize: 22, color: "#211c3a" }}>Resultado da análise</h2>
            <button onClick={() => setAnalysis(null)} style={{ border: 0, background: "transparent", color: "#7957d5", cursor: "pointer" }}>
              <RefreshCw size={17} />
            </button>
          </div>
          <ResultCard title="Síntese" text={analysis.sintese} icon={<Brain size={17} />} />
          <ResultList title="Pontos de atenção" items={analysis.pontos_atencao} icon={<AlertCircle size={17} />} />
          <ResultCard title="Adaptação proposta" text={analysis.adaptacao_proposta} icon={<Sparkles size={17} />} />
          <ResultList title="Etapas sugeridas" items={analysis.etapas} icon={<CheckCircle2 size={17} />} />
          <ResultList title="Recursos recomendados" items={analysis.recursos} icon={<BookOpen size={17} />} />
          <ResultCard title="Justificativa pedagógica" text={analysis.justificativa_pedagogica} icon={<Lightbulb size={17} />} />
          <ResultCard title="Verificação da aprendizagem" text={analysis.verificacao_aprendizagem} icon={<CheckCircle2 size={17} />} />
          <ResultList title="Cuidados e revisão humana" items={analysis.cuidados} icon={<ShieldCheck size={17} />} />
          <p style={{ fontSize: 11, color: "#716b86", background: "#f2effa", padding: 14, borderRadius: 12, lineHeight: 1.7 }}>
            Conteúdo gerado por IA: pode conter imprecisões. O educador deve revisar e validar as recomendações antes de utilizá-las.
          </p>
        </section>
      )}
    </div>
  );
}

function ResultCard({ title, text, icon }: { title: string; text?: string; icon: React.ReactNode }) {
  if (!text) return null;
  return (
    <article style={{ background: "#fff", border: "1px solid #ebe7f2", borderRadius: 16, padding: 20 }}>
      <h3 style={{ display: "flex", alignItems: "center", gap: 9, color: "#7957d5", fontSize: 14, margin: "0 0 10px" }}>
        {icon}{title}
      </h3>
      <p style={{ fontSize: 13, color: "#716b86", lineHeight: 1.8, whiteSpace: "pre-wrap", margin: 0 }}>{text}</p>
    </article>
  );
}

function ResultList({ title, items, icon }: { title: string; items?: string[]; icon: React.ReactNode }) {
  if (!items?.length) return null;
  return (
    <article style={{ background: "#fff", border: "1px solid #ebe7f2", borderRadius: 16, padding: 20 }}>
      <h3 style={{ display: "flex", alignItems: "center", gap: 9, color: "#7957d5", fontSize: 14, margin: "0 0 10px" }}>
        {icon}{title}
      </h3>
      <ul style={{ paddingLeft: 20, margin: 0, color: "#716b86", fontSize: 13, lineHeight: 1.9 }}>
        {items.map((item, index) => <li key={index}>{item}</li>)}
      </ul>
    </article>
  );
}
