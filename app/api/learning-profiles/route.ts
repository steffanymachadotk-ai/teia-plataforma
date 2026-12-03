import { NextRequest, NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { requireUserId } from "@/lib/auth";
export const runtime = "nodejs";
const str = (v: unknown, n: number) => typeof v === "string" ? v.trim().slice(0,n) : "";
const validId = (v: unknown) => { const n=Number(v); return Number.isSafeInteger(n)&&n>0?n:null; };
export async function GET(req: NextRequest) {
 const { userId, response } = await requireUserId(); if(response) return response;
 const rawS=req.nextUrl.searchParams.get("studentId"), rawE=req.nextUrl.searchParams.get("educatorId");
 const studentId=rawS?validId(rawS):null, educatorId=rawE?validId(rawE):null;
 if ((rawS&&!studentId)||(rawE&&!educatorId)) return NextResponse.json({error:"Filtro inválido."},{status:400});
 try { const sql=getSql(); const profiles=await sql`SELECT lp.id, lp.student_id AS "studentId", lp.educator_id AS "educatorId", s.name AS "studentName", e.name AS "educatorName", lp.learning_preferences AS "learningPreferences", lp.support_strategies AS "supportStrategies", lp.created_at AS "createdAt", lp.updated_at AS "updatedAt" FROM learning_profiles lp JOIN students s ON s.id=lp.student_id JOIN educators e ON e.id=lp.educator_id WHERE lp.owner_id=${userId} AND (${studentId}::bigint IS NULL OR lp.student_id=${studentId}) AND (${educatorId}::bigint IS NULL OR lp.educator_id=${educatorId}) ORDER BY lp.updated_at DESC`; return NextResponse.json({profiles}); }
 catch(error) { console.error("Falha ao consultar perfis:",error); return NextResponse.json({error:"Não foi possível consultar os perfis."},{status:500}); }
}
async function readBody(req: NextRequest) { try { return await req.json() as Record<string,unknown>; } catch { return null; } }
export async function POST(req: NextRequest) {
 const { userId, response } = await requireUserId(); if(response) return response;
 const body=await readBody(req); if(!body) return NextResponse.json({error:"Solicitação inválida."},{status:400});
 const studentId=validId(body.studentId), educatorId=validId(body.educatorId), learningPreferences=str(body.learningPreferences,5000), supportStrategies=str(body.supportStrategies,5000);
 if(!studentId||!educatorId) return NextResponse.json({error:"Selecione estudante e educador válidos."},{status:400});
 if(!learningPreferences&&!supportStrategies) return NextResponse.json({error:"Informe uma preferência ou estratégia de apoio."},{status:400});
 try { const sql=getSql(); const [student, educator] = await Promise.all([sql`SELECT id FROM students WHERE id=${studentId} AND owner_id=${userId}`, sql`SELECT id FROM educators WHERE id=${educatorId} AND owner_id=${userId}`]); if(!Array.isArray(student) || student.length === 0 || !Array.isArray(educator) || educator.length === 0) return NextResponse.json({error:"Estudante ou educador não encontrado nesta conta."},{status:404}); const rows=await sql`INSERT INTO learning_profiles (owner_id,student_id,educator_id,learning_preferences,support_strategies) VALUES (${userId},${studentId},${educatorId},${learningPreferences},${supportStrategies}) ON CONFLICT (student_id,educator_id) DO UPDATE SET learning_preferences=EXCLUDED.learning_preferences,support_strategies=EXCLUDED.support_strategies,updated_at=NOW() WHERE learning_profiles.owner_id=EXCLUDED.owner_id RETURNING id,student_id AS "studentId",educator_id AS "educatorId",learning_preferences AS "learningPreferences",support_strategies AS "supportStrategies",created_at AS "createdAt",updated_at AS "updatedAt"`; const profile=Array.isArray(rows)?rows[0]:undefined; if(!profile) return NextResponse.json({error:"Não foi possível confirmar o cadastro."},{status:500}); return NextResponse.json({profile},{status:201}); }
 catch(error) { console.error("Falha ao salvar perfil:",error); return NextResponse.json({error:"Não foi possível salvar. Verifique se estudante e educador existem."},{status:500}); }
}
export async function PATCH(req: NextRequest) {
 const { userId, response } = await requireUserId(); if(response) return response;
 const body=await readBody(req); if(!body) return NextResponse.json({error:"Solicitação inválida."},{status:400});
 const id=validId(body.id), studentId=validId(body.studentId), educatorId=validId(body.educatorId), learningPreferences=str(body.learningPreferences,5000), supportStrategies=str(body.supportStrategies,5000);
 if(!id||!studentId||!educatorId) return NextResponse.json({error:"Identificador, estudante e educador válidos são obrigatórios."},{status:400});
 if(!learningPreferences&&!supportStrategies) return NextResponse.json({error:"Informe uma preferência ou estratégia de apoio."},{status:400});
 try { const sql=getSql(); const [student, educator] = await Promise.all([sql`SELECT id FROM students WHERE id=${studentId} AND owner_id=${userId}`, sql`SELECT id FROM educators WHERE id=${educatorId} AND owner_id=${userId}`]); if(!Array.isArray(student) || student.length === 0 || !Array.isArray(educator) || educator.length === 0) return NextResponse.json({error:"Estudante ou educador não encontrado nesta conta."},{status:404}); const rows=await sql`UPDATE learning_profiles SET student_id=${studentId},educator_id=${educatorId},learning_preferences=${learningPreferences},support_strategies=${supportStrategies},updated_at=NOW() WHERE id=${id} AND owner_id=${userId} RETURNING id,student_id AS "studentId",educator_id AS "educatorId",learning_preferences AS "learningPreferences",support_strategies AS "supportStrategies",created_at AS "createdAt",updated_at AS "updatedAt"`; const profile=Array.isArray(rows)?rows[0]:undefined; if(!profile) return NextResponse.json({error:"Perfil não encontrado."},{status:404}); return NextResponse.json({profile}); }
 catch(error) { console.error("Falha ao atualizar perfil:",error); return NextResponse.json({error:"Não foi possível atualizar o perfil. Verifique os vínculos."},{status:500}); }
}
export async function DELETE(req: NextRequest) { const { userId, response } = await requireUserId(); if(response) return response; const id=validId(req.nextUrl.searchParams.get("id")); if(!id) return NextResponse.json({error:"Identificador inválido."},{status:400}); try { const sql=getSql(); const rows=await sql`DELETE FROM learning_profiles WHERE id=${id} AND owner_id=${userId} RETURNING id`; if(!Array.isArray(rows)||rows.length===0) return NextResponse.json({error:"Perfil não encontrado."},{status:404}); return NextResponse.json({success:true}); } catch(error) { console.error("Falha ao excluir perfil:",error); return NextResponse.json({error:"Não foi possível excluir o perfil."},{status:500}); } }