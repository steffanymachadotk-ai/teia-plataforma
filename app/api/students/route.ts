import { NextRequest, NextResponse } from "next/server";
import { getSql } from "@/lib/db";

export const runtime = "nodejs";

const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

export async function GET() {
  try {
    const sql = getSql();
    const students = await sql`
      SELECT id, name, age, class_name AS "className",
             institution, notes, created_at AS "createdAt",
             updated_at AS "updatedAt"
      FROM students
      ORDER BY created_at DESC
    `;
    return NextResponse.json({ students });
  } catch (error) {
    console.error("Falha ao consultar estudantes:", error);
    return NextResponse.json({ error: "Não foi possível consultar os estudantes." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Solicitação inválida." }, { status: 400 }); }

  const name = text(body.name, 160);
  if (!name) return NextResponse.json({ error: "O nome do estudante é obrigatório." }, { status: 400 });

  try {
    const sql = getSql();
    const result = await sql`
      INSERT INTO students (name, age, class_name, institution, notes)
      VALUES (
        ${name}, ${text(body.age, 30)}, ${text(body.className, 120)},
        ${text(body.institution, 180)}, ${text(body.notes, 5000)}
      )
      RETURNING id, name, age, class_name AS "className", institution, notes,
                created_at AS "createdAt", updated_at AS "updatedAt"
    `;
    const student = Array.isArray(result) ? result[0] : undefined;
    if (!student) {
      return NextResponse.json({ error: "Não foi possível confirmar o cadastro." }, { status: 500 });
    }
    return NextResponse.json({ student }, { status: 201 });
  } catch (error) {
    console.error("Falha ao cadastrar estudante:", error);
    return NextResponse.json({ error: "Não foi possível cadastrar o estudante." }, { status: 500 });
  }
}
