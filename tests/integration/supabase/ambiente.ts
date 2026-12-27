// Endereço e chaves do Supabase local, lidos do CLI na hora: nada disso fica gravado no repositório.
import { execFileSync } from "node:child_process";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { criarDadosIniciais } from "../../apoio/mock/dados-iniciais";
import { sincronizarFotosDoSeed } from "../../../scripts/fotos-do-seed";

interface StatusLocal { API_URL: string; PUBLISHABLE_KEY: string; SECRET_KEY: string }

let status: StatusLocal | undefined;

export function ambienteLocal(): StatusLocal {
  if (!status) {
    const saida = execFileSync("npx", ["supabase", "status", "-o", "json"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    status = JSON.parse(saida) as StatusLocal;
  }
  return status;
}

const semSessaoSalva = { auth: { persistSession: false, autoRefreshToken: false } };

/** Cliente como um visitante: só a chave pública. */
export const clienteVisitante = (): SupabaseClient => createClient(ambienteLocal().API_URL, ambienteLocal().PUBLISHABLE_KEY, semSessaoSalva);

/** Ignora o RLS. Só para preparar o banco nos testes, nunca para conferir permissão. */
export const clienteAdmin = (): SupabaseClient => createClient(ambienteLocal().API_URL, ambienteLocal().SECRET_KEY, semSessaoSalva);

/** Senha das contas do seed (scripts/gerar-seed.ts). */
export const SENHA_SEED = "demonstracao-local";
export const EMAILS_SEED = { focinho: "contato@focinholivre.example", dora: "dora@protetora.example", caio: "caio@protetor.example" } as const;

/** Cliente com a sessão de uma conta, como o navegador dela. */
export async function clienteDaConta(email: string, senha = SENHA_SEED): Promise<SupabaseClient> {
  const cliente = clienteVisitante();
  const { error } = await cliente.auth.signInWithPassword({ email, password: senha });
  if (error) throw new Error(`Não entrou como ${email}: ${error.message}`);
  return cliente;
}

/** Conta confirmada que não pertence a nenhuma organização. */
export async function clienteSemOrganizacao(): Promise<SupabaseClient> {
  const email = `sem-org-${crypto.randomUUID()}@teste.example`;
  const { error } = await clienteAdmin().auth.admin.createUser({ email, password: SENHA_SEED, email_confirm: true });
  if (error) throw new Error(`Não criou a conta de teste: ${error.message}`);
  return clienteDaConta(email);
}

/** Volta o banco e as fotos aos dados do seed (função criada por supabase/seed.sql). */
export async function recriarDados(): Promise<void> {
  const admin = clienteAdmin();
  const { error } = await admin.rpc("recriar_dados_de_demonstracao");
  if (error) throw new Error(`Não recriou os dados: ${error.message}`);
  await sincronizarFotosDoSeed(admin, criarDadosIniciais(Date.now()).animais);
}

/** Roda SQL como dono do banco local, para montar situações que a API não permite (como forçar uma falha). Um comando por item. */
export function executarSql(...comandos: string[]): void {
  for (const sql of comandos) execFileSync("npx", ["supabase", "db", "query", sql], { stdio: ["ignore", "ignore", "pipe"] });
}

/** Uma consulta como dono do banco local, para conferir o que a API não mostra (agendamentos, permissões). */
export function consultarSql(sql: string): Record<string, unknown>[] {
  const saida = execFileSync("npx", ["supabase", "db", "query", "-o", "json", sql], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  const lido = JSON.parse(saida) as { rows: Record<string, unknown>[] } | Record<string, unknown>[];
  return Array.isArray(lido) ? lido : lido.rows;
}
