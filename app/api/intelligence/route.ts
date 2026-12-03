import { NextRequest, NextResponse } from "next/server";
import { requireUserId } from "@/lib/auth";

export const runtime = "nodejs";

const clean = (value: unknown, max = 3000) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

export async function POST(request: NextRequest) {
  const { response } = await requireUserId();
  if (response) return response;
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Configure GROQ_API_KEY nas variáveis de ambiente do servidor." },
      { status: 503 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Solicitação inválida." }, { status: 400 });
  }

  const subject = clean(body.subject, 120);
  const grade = clean(body.grade, 120);
  const objective = clean(body.objective);
  const activity = clean(body.activity);
  const barrier = clean(body.barrier);
  const preferredFormat = clean(body.preferredFormat, 120);

  if (!subject || !grade || !objective || !activity || !barrier) {
    return NextResponse.json(
      { error: "Preencha componente curricular, turma, objetivo, atividade e necessidade observada." },
      { status: 400 }
    );
  }

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(45000),
      body: JSON.stringify({
        model: "openai/gpt-oss-120b",
        temperature: 0.3,
        max_completion_tokens: 1800,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "Você é a TEIA Intelligence, assistente de apoio pedagógico inclusivo. Analise o contexto informado pelo educador e proponha adaptações práticas, específicas e respeitosas. Não diagnostique nem rotule estudantes. Preserve os objetivos de aprendizagem sempre que possível. Não invente fontes, leis ou dados. Responda em português brasileiro e exclusivamente em JSON válido com as chaves: sintese (string), pontos_atencao (array de strings), adaptacao_proposta (string), etapas (array de strings), recursos (array de strings), justificativa_pedagogica (string), verificacao_aprendizagem (string), cuidados (array de strings).",
          },
          {
            role: "user",
            content: JSON.stringify({
              componente_curricular: subject,
              etapa_ou_turma: grade,
              objetivo_de_aprendizagem: objective,
              atividade_original: activity,
              necessidade_ou_barreira_observada: barrier,
              formato_preferido: preferredFormat || "Sugerir formato adequado",
            }),
          },
        ],
      }),
    });

    if (!response.ok) {
      const detail = await response.text();
      console.error("Groq API error:", response.status, detail.slice(0, 400));
      return NextResponse.json(
        {
          error:
            response.status === 429
              ? "Limite de uso da IA atingido. Aguarde e tente novamente."
              : "A IA não conseguiu concluir a análise. Tente novamente.",
        },
        { status: response.status === 429 ? 429 : 502 }
      );
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== "string" || !content.trim()) {
      return NextResponse.json({ error: "A IA retornou uma resposta vazia." }, { status: 502 });
    }

    try {
      return NextResponse.json({
        analysis: JSON.parse(content),
        model: "openai/gpt-oss-120b",
      });
    } catch {
      return NextResponse.json({ error: "A resposta da IA veio em formato inesperado." }, { status: 502 });
    }
  } catch (error) {
    console.error("TEIA Intelligence request failed:", error);
    return NextResponse.json(
      { error: "Falha ao conectar à IA. Verifique a conexão e tente novamente." },
      { status: 502 }
    );
  }
}
