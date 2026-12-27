// Gera supabase/seed.sql a partir dos dados fictícios do dublê de teste (tests/apoio/mock), que continuam sendo a única fonte.
// Uso: npm run seed:gerar. O seed só roda no banco local e no de homologação (supabase db reset), nunca no db push.
import { writeFileSync } from "node:fs";
import { criarDadosIniciais } from "../tests/apoio/mock/dados-iniciais";
import { caminhoNoStorage } from "./fotos-do-seed";
import type { DadosDaRede } from "@/domain/tipos";

/** Senha das contas de demonstração no banco local e de homologação. Não protege nada real. */
export const SENHA_DEMONSTRACAO = "demonstracao-local";

type Valor = string | number | boolean | null | undefined | string[] | object;

// As datas ficam relativas ao momento do reset, como no dublê de teste, que as cria relativas ao dia.
const AGORA = Date.now();
const data = (ms: number | null | undefined) => (ms == null ? "null" : `now() - interval '${AGORA - ms} milliseconds'`);
const texto = (s: string) => `'${s.replaceAll("'", "''")}'`;

function literal(valor: Valor): string {
  if (valor == null) return "null";
  if (typeof valor === "string") return texto(valor);
  if (typeof valor === "number" || typeof valor === "boolean") return String(valor);
  if (Array.isArray(valor)) return valor.length ? `array[${valor.map(texto).join(", ")}]` : "'{}'::text[]";
  return `${texto(JSON.stringify(valor))}::jsonb`;
}

/** Um insert por tabela; cada linha já vem com os valores em SQL. */
function inserir(tabela: string, colunas: string[], linhas: string[][], conflito = ""): string {
  if (!linhas.length) return "";
  return `insert into ${tabela} (${colunas.join(", ")}) values\n${linhas.map((l) => `  (${l.join(", ")})`).join(",\n")}${conflito ? `\n${conflito}` : ""};\n\n`;
}

const TABELAS = ["organizacoes", "organizacoes_contato", "membros", "lares", "animais", "solicitacoes", "movimentacoes", "notificacoes", "adocoes", "historico_adocoes"];

const idDaConta = (indice: number) => `00000000-0000-4000-8000-${String(indice + 1).padStart(12, "0")}`;

// As contas do seed sobrevivem à recriação: só voltam a senha e a confirmação. As demais contas são apagadas.
function contas(d: DadosDaRede): string {
  const ids = d.organizacoes.map((_, i) => texto(idDaConta(i))).join(", ");
  const usuarios = d.organizacoes.map((o, i) => [
    texto("00000000-0000-0000-0000-000000000000"), texto(idDaConta(i)), texto("authenticated"), texto("authenticated"), texto(o.email),
    `extensions.crypt(${texto(SENHA_DEMONSTRACAO)}, extensions.gen_salt('bf'))`, "now()",
    `'{"provider": "email", "providers": ["email"]}'::jsonb`, "'{}'::jsonb", "now()", "now()", "''", "''", "''", "''",
  ]);
  const identidades = d.organizacoes.map((o, i) => [
    texto(idDaConta(i)), texto(idDaConta(i)), literal({ sub: idDaConta(i), email: o.email, email_verified: true }), texto("email"), "now()", "now()", "now()",
  ]);
  return `delete from auth.users where id not in (${ids});\n\n`
    + inserir("auth.users", ["instance_id", "id", "aud", "role", "email", "encrypted_password", "email_confirmed_at", "raw_app_meta_data",
      "raw_user_meta_data", "created_at", "updated_at", "confirmation_token", "recovery_token", "email_change_token_new", "email_change"], usuarios,
    "on conflict (id) do update set encrypted_password = excluded.encrypted_password, email_confirmed_at = now()")
    + inserir("auth.identities", ["provider_id", "user_id", "identity_data", "provider", "last_sign_in_at", "created_at", "updated_at"], identidades,
      "on conflict (provider_id, provider) do nothing")
    + inserir("public.membros", ["usuario_id", "org_id"], d.organizacoes.map((o, i) => [texto(idDaConta(i)), texto(o.id)]));
}

function organizacoes(d: DadosDaRede): string {
  return inserir("public.organizacoes", ["id", "nome", "tipo", "cidade", "uf", "cor", "sobre"],
    d.organizacoes.map((o) => [o.id, o.nome, o.tipo, o.cidade, o.uf, o.cor, o.sobre].map(literal)))
    + inserir("public.organizacoes_contato", ["org_id", "responsavel", "email", "telefone", "nivel_padrao", "canais"],
      d.organizacoes.map((o) => [o.id, o.responsavel, o.email, o.telefone, o.nivelPadrao, o.canais].map(literal)))
    + inserir("public.historico_adocoes", ["org_id", "adocoes", "dias_medios"],
      Object.entries(d.historicoAdocoes).map(([orgId, h]) => [literal(orgId), `array[${h.adocoes.join(", ")}]`, String(h.diasMedios)]));
}

function lares(d: DadosDaRede): string {
  return inserir("public.lares", ["id", "org_id", "nome", "bairro", "cidade", "telefone", "capacidade", "aceita", "disponivel_ate", "ativo", "obs"],
    d.lares.map((l) => [...[l.id, l.orgId, l.nome, l.bairro, l.cidade, l.telefone, l.capacidade, l.aceita].map(literal), data(l.disponivelAte), literal(l.ativo), literal(l.obs)]));
}

function animais(d: DadosDaRede): string {
  return inserir("public.animais", ["id", "org_id", "nome", "especie", "sexo", "porte", "idade_meses", "raca", "fotos", "energia", "criancas", "caes", "gatos",
    "horas_sozinho", "precisa_quintal", "experiencia", "cadastrado_em", "status", "nivel", "lar_id", "historia", "castrado", "vacinado", "vermifugado"],
  d.animais.map((a) => [
    ...[a.id, a.orgId, a.nome, a.especie, a.sexo, a.porte, a.idadeMeses, a.raca, a.fotos.map((foto) => caminhoNoStorage(a.orgId, foto)), a.energia, a.criancas, a.caes, a.gatos, a.horasSozinho, a.precisaQuintal, a.experiencia].map(literal),
    data(a.cadastradoEm), ...[a.status, a.nivel, a.larId, a.historia, a.castrado, a.vacinado, a.vermifugado].map(literal),
  ]));
}

function solicitacoes(d: DadosDaRede): string {
  return inserir("public.solicitacoes", ["id", "animal_id", "org_id", "nome", "email", "telefone", "mensagem", "perfil", "etapa", "criada_em", "motivo",
    "anotacoes", "outros_animais", "privacidade_versao", "privacidade_em", "encerrada_em"],
  d.solicitacoes.map((s) => [
    ...[s.id, s.animalId, s.orgId, s.nome, s.email, s.telefone, s.mensagem, s.perfil, s.etapa].map(literal), data(s.criadaEm),
    ...[s.motivo, s.anotacoes, s.outrosAnimais, s.privacidade?.versao].map(literal), data(s.privacidade?.em), data(s.encerradaEm),
  ]));
}

function historico(d: DadosDaRede): string {
  return inserir("public.movimentacoes", ["id", "org_id", "animal_id", "tipo", "texto", "data", "pessoa_id"],
    d.movimentacoes.map((m) => [...[m.id, m.orgId, m.animalId, m.tipo, m.texto].map(literal), data(m.data), literal(m.pessoaId)]))
    + inserir("public.notificacoes", ["id", "org_id", "tipo", "texto", "detalhe", "link", "data", "lida", "pessoa_id"],
      d.notificacoes.map((n) => [...[n.id, n.orgId, n.tipo, n.texto, n.detalhe, n.link].map(literal), data(n.data), literal(n.lida), literal(n.pessoaId)]))
    + inserir("public.adocoes", ["id", "org_id", "animal_id", "solicitacao_id", "adotante", "cidade", "data", "observacoes", "devolvida_em"],
      d.adocoes.map((a) => [...[a.id, a.orgId, a.animalId, a.solicitacaoId, a.adotante, a.cidade].map(literal), data(a.data), literal(a.observacoes), data(a.devolvidaEm)]));
}

// Tudo dentro de uma função: os testes recriam os dados entre um caso e outro sem esperar um db reset.
// Só a chave de serviço chama; e o seed nunca vai para produção (db push não aplica seed.sql).
export function gerarSeed(d: DadosDaRede): string {
  return "-- Gerado por scripts/gerar-seed.ts a partir de criarDadosIniciais. Não edite à mão.\n"
    + "-- Dados fictícios: só para o banco local e o de homologação.\n\n"
    + "create or replace function public.recriar_dados_de_demonstracao() returns void\n"
    + "language plpgsql security definer set search_path = ''\nas $$\nbegin\n"
    + `truncate ${TABELAS.map((t) => `public.${t}`).join(", ")};\n\n`
    + organizacoes(d) + contas(d) + lares(d) + animais(d) + solicitacoes(d) + historico(d)
    + "end $$;\n\n"
    + "revoke all on function public.recriar_dados_de_demonstracao() from public, anon, authenticated;\n"
    + "grant execute on function public.recriar_dados_de_demonstracao() to service_role;\n\n"
    + "select public.recriar_dados_de_demonstracao();\n";
}

writeFileSync(new URL("../supabase/seed.sql", import.meta.url), gerarSeed(criarDadosIniciais(AGORA)));
console.log("supabase/seed.sql gerado.");
