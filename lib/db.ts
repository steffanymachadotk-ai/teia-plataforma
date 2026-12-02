import { neon } from "@neondatabase/serverless";

let sqlClient: ReturnType<typeof neon> | undefined;

/**
 * Inicializa a conexão somente quando uma rota realmente precisar acessar
 * o banco. Assim, a ausência de DATABASE_URL não interrompe a compilação
 * nem a inicialização das páginas que não usam o PostgreSQL.
 */
export function getSql() {
  if (sqlClient) return sqlClient;

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("A variável DATABASE_URL não foi configurada.");
  }

  sqlClient = neon(databaseUrl);
  return sqlClient;
}
