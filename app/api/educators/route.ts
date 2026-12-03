import { NextRequest, NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { requireUserId } from "@/lib/auth";

export const runtime = "nodejs";

const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

export async function GET() {
  const { userId, response } = await requireUserId();
  if (response) return response;
  try {
    const sql = getSql();
    const educators = await sql`
      SELECT id, name, role, institution, email, notes,
             created_at AS "createdAt", updated_at AS "updatedAt"
      FROM educators
      WHERE owner_id = ${userId}
      ORDER BY created_at DESC
    `;
    return NextResponse.json({ educators });
  } catch (error) {
    console.error("Falha ao consultar educadores:", error);
    return NextResponse.json({ error: "Não foi possível consultar os educadores." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { userId, response } = await requireUserId();
  if (response) return response;
  let body: Record<string, unknown>;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Solicitação inválida." }, { status: 400 }); }

  const name = text(body.name, 160);
  if (!name) return NextResponse.json({ error: "O nome do educador é obrigatório." }, { status: 400 });

  try {
    const sql = getSql();
    const result = await sql`
      INSERT INTO educators (owner_id, name, role, institution, email, notes)
      VALUES (
        ${userId}, ${name}, ${text(body.role, 120)}, ${text(body.institution, 180)},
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

export async function PATCH(request: NextRequest) {
  const { userId, response } = await requireUserId();
  if (response) return response;
  let body: Record<string, unknown>;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Solicitação inválida." }, { status: 400 }); }

  const id = Number(body.id);
  const name = text(body.name, 160);
  if (!Number.isSafeInteger(id) || id <= 0 || !name) {
    return NextResponse.json({ error: "Identificador e nome válidos são obrigatórios." }, { status: 400 });
  }

  try {
    const sql = getSql();
    const result = await sql`
      UPDATE educators
      SET name = ${name}, role = ${text(body.role, 120)},
          institution = ${text(body.institution, 180)},
          email = ${text(body.email, 254)},
          notes = ${text(body.notes, 5000)}, updated_at = NOW()
      WHERE id = ${id} AND owner_id = ${userId}
      RETURNING id, name, role, institution, email, notes,
                created_at AS "createdAt", updated_at AS "updatedAt"
    `;
    const educator = Array.isArray(result) ? result[0] : undefined;
    if (!educator) return NextResponse.json({ error: "Educador não encontrado." }, { status: 404 });
    return NextResponse.json({ educator });
  } catch (error) {
    console.error("Falha ao atualizar educador:", error);
    return NextResponse.json({ error: "Não foi possível atualizar o educador." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const { userId, response } = await requireUserId();
  if (response) return response;
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isSafeInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Identificador inválido." }, { status: 400 });
  }
  try {
    const sql = getSql();
    const result = await sql`DELETE FROM educators WHERE id = ${id} AND owner_id = ${userId} RETURNING id`;
    if (!Array.isArray(result) || result.length === 0) {
      return NextResponse.json({ error: "Educador não encontrado." }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Falha ao excluir educador:", error);
    return NextResponse.json({ error: "Não foi possível excluir o educador." }, { status: 500 });
  }
}
