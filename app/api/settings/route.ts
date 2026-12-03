import { NextRequest, NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { requireUserId } from "@/lib/auth";

export const runtime = "nodejs";

const defaults = {
  platformProfile: { name: "TEIA", description: "Plataforma inteligente de aprendizagem inclusiva", institution: "" },
  preferences: { notifications: true, emailUpdates: false, language: "pt-BR" },
  accessibility: { largeText: false, highContrast: false, reduceMotion: false },
};
const allowed = ["platformProfile", "preferences", "accessibility"] as const;
type Section = typeof allowed[number];

function cleanSection(section: Section, value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  if (section === "platformProfile") {
    return {
      name: typeof input.name === "string" ? input.name.trim().slice(0, 100) : defaults.platformProfile.name,
      description: typeof input.description === "string" ? input.description.trim().slice(0, 500) : defaults.platformProfile.description,
      institution: typeof input.institution === "string" ? input.institution.trim().slice(0, 180) : "",
    };
  }
  if (section === "preferences") {
    return {
      notifications: input.notifications === true,
      emailUpdates: input.emailUpdates === true,
      language: input.language === "pt-BR" ? "pt-BR" : "pt-BR",
    };
  }
  return {
    largeText: input.largeText === true,
    highContrast: input.highContrast === true,
    reduceMotion: input.reduceMotion === true,
  };
}

export async function GET() {
  const { userId, response } = await requireUserId();
  if (response) return response;
  try {
    const sql = getSql();
    const rows = await sql`
      INSERT INTO educator_settings (owner_id) VALUES (${userId})
      ON CONFLICT (owner_id) DO UPDATE SET owner_id = EXCLUDED.owner_id
      RETURNING platform_profile AS "platformProfile",
                preferences, accessibility, updated_at AS "updatedAt"
    `;
    const row = Array.isArray(rows) ? rows[0] : null;
    if (!row) throw new Error("Configurações não encontradas.");
    return NextResponse.json({ settings: row });
  } catch (error) {
    console.error("Falha ao carregar configurações:", error);
    return NextResponse.json({ error: "Não foi possível carregar as configurações. Confirme se a migração 003 foi executada no Neon." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const { userId, response } = await requireUserId();
  if (response) return response;
  let body: Record<string, unknown>;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Solicitação inválida." }, { status: 400 }); }

  const updates: Partial<Record<Section, Record<string, unknown>>> = {};
  for (const section of allowed) {
    if (section in body) {
      const cleaned = cleanSection(section, body[section]);
      if (!cleaned) return NextResponse.json({ error: "Formato de configuração inválido." }, { status: 400 });
      updates[section] = cleaned;
    }
  }
  if (!Object.keys(updates).length) {
    return NextResponse.json({ error: "Nenhuma configuração válida foi enviada." }, { status: 400 });
  }

  try {
    const sql = getSql();
    const rows = await sql`
      INSERT INTO educator_settings (owner_id) VALUES (${userId})
      ON CONFLICT (owner_id) DO UPDATE SET
        platform_profile = CASE WHEN ${"platformProfile" in updates} THEN educator_settings.platform_profile || ${JSON.stringify(updates.platformProfile ?? {})}::jsonb ELSE educator_settings.platform_profile END,
        preferences = CASE WHEN ${"preferences" in updates} THEN educator_settings.preferences || ${JSON.stringify(updates.preferences ?? {})}::jsonb ELSE educator_settings.preferences END,
        accessibility = CASE WHEN ${"accessibility" in updates} THEN educator_settings.accessibility || ${JSON.stringify(updates.accessibility ?? {})}::jsonb ELSE educator_settings.accessibility END,
        updated_at = NOW()
      RETURNING platform_profile AS "platformProfile",
                preferences, accessibility, updated_at AS "updatedAt"
    `;
    const settings = Array.isArray(rows) ? rows[0] : null;
    if (!settings) throw new Error("Não foi possível salvar as configurações.");
    return NextResponse.json({ settings });
  } catch (error) {
    console.error("Falha ao salvar configurações:", error);
    return NextResponse.json({ error: "Não foi possível salvar as configurações. Confirme se a migração 003 foi executada no Neon." }, { status: 500 });
  }
}
