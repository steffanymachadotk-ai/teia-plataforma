import { NextRequest, NextResponse } from "next/server";
import { getSql } from "@/lib/db";

export const runtime = "nodejs";

const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

export async function GET() {
  try {
    const sql = getSql();
    const educators = await sql`
      SELECT id, name, role, institution, email, notes,
             created_at AS "createdAt", updated_at AS "updatedAt"
      FROM educators
      ORDER BY created_at DESC
    `;
    return NextResponse.json({ educators });
  } catch (error) {
    console.error("Falha ao consultar educadores:", error);
    return NextResponse.json({ error: "Não foi possível consultar os educadores." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Solicitação inválida." }, { status: 400 }); }

  const name = text(body.name, 160);
  if (!name) return NextResponse.json({ error: "O nome do educador é obrigatório." }, { status: 400 });

  try {
    const sql = getSql();
    const result = await sql`
      INSERT INTO educators (name, role, institution, email, notes)
      VALUES (
        ${name}, ${text(body.role, 120)}, ${text(body.institution, 180)},
        ${text(body.email, 254)}, ${text(body.notes, 5000)}
      )
      RETURNING id, name, role, institution, email, notes,
                created_at AS "createdAt", updated_at AS "updatedAt"
    `;
    const educator = Array.isArray(result) ? result[0] : undefined;
    if (!educator) {
      return NextResponse.json({ error: "Não foi possível confirmar o cadastro." }, { status: 500 });
    }
    return NextResponse.json({ educator }, { status: 201 });
  } catch (error) {
    console.error("Falha ao cadastrar educador:", error);
    return NextResponse.json({ error: "Não foi possível cadastrar o educador." }, { status: 500 });
  }
}
