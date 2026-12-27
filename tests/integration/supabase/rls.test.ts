// Ataca a API do Supabase direto, sem o adaptador: o que passa aqui passaria para qualquer pessoa com a chave pública.
import type { SupabaseClient } from "@supabase/supabase-js";
import { beforeAll, describe, expect, test } from "vitest";
import { clienteDaConta, clienteSemOrganizacao, clienteVisitante, EMAILS_SEED, recriarDados } from "./ambiente";

const TABELAS_DA_ORG = ["lares", "animais", "solicitacoes", "movimentacoes", "notificacoes", "adocoes", "organizacoes_contato"] as const;
const TODAS = [...TABELAS_DA_ORG, "organizacoes", "membros", "historico_adocoes"] as const;
const NEGADO = "42501";

let dora: SupabaseClient;
let semOrganizacao: SupabaseClient;

beforeAll(async () => {
  await recriarDados();
  dora = await clienteDaConta(EMAILS_SEED.dora);
  semOrganizacao = await clienteSemOrganizacao();
});

describe("visitante sem conta", () => {
  test.each(TODAS)("should_deny_reading_%s_when_visitor_has_no_account", async (tabela) => {
    const { data, error } = await clienteVisitante().from(tabela).select("*");
    expect({ linhas: data?.length ?? 0, codigo: error?.code }).toEqual({ linhas: 0, codigo: NEGADO });
  });
});

describe("conta de outra organização", () => {
  test("should_see_own_solicitations_when_dora_reads_them", async () => {
    const { data } = await dora.from("solicitacoes").select("id");
    expect(data!.length).toBeGreaterThan(0);
  });

  test.each(TABELAS_DA_ORG)("should_return_only_own_rows_from_%s_when_dora_reads_everything", async (tabela) => {
    const { data, error } = await dora.from(tabela).select("org_id");
    expect(error).toBeNull();
    expect(data!.filter((linha) => linha.org_id !== "dora")).toEqual([]);
  });

  test("should_return_only_own_organization_when_dora_reads_organizacoes", async () => {
    const { data } = await dora.from("organizacoes").select("id");
    expect(data!.map((o) => o.id)).toEqual(["dora"]);
  });

  test("should_deny_network_history_table_when_dora_reads_it_directly", async () => {
    const { error } = await dora.from("historico_adocoes").select("*");
    expect(error?.code).toBe(NEGADO);
  });
});

describe("conta sem organização", () => {
  test.each(TODAS.filter((t) => t !== "historico_adocoes"))("should_read_nothing_from_%s_when_account_has_no_organization", async (tabela) => {
    const { data } = await semOrganizacao.from(tabela).select("*");
    expect(data).toEqual([]);
  });
});

describe("escrita direta nas tabelas", () => {
  test.each(TODAS)("should_deny_insert_into_%s_when_dora_writes_directly", async (tabela) => {
    const linha: Record<string, string> = tabela === "organizacoes" ? { id: "invasora" } : { org_id: "dora" };
    const { error } = await dora.from(tabela).insert(linha);
    expect(error?.code).toBe(NEGADO);
  });

  test("should_deny_update_when_dora_changes_own_animal_directly", async () => {
    const { error } = await dora.from("animais").update({ status: "adotado" }).eq("org_id", "dora");
    expect(error?.code).toBe(NEGADO);
  });

  test("should_deny_update_when_dora_changes_tonha_of_focinho_directly", async () => {
    const { error } = await dora.from("animais").update({ status: "reservado" }).eq("org_id", "focinho");
    expect(error?.code).toBe(NEGADO);
  });

  test("should_deny_delete_when_dora_deletes_solicitations_directly", async () => {
    const { error } = await dora.from("solicitacoes").delete().neq("id", "");
    expect(error?.code).toBe(NEGADO);
  });

  test("should_deny_insert_when_visitor_creates_solicitation_directly", async () => {
    const { error } = await clienteVisitante().from("solicitacoes").insert({ animal_id: "a01", org_id: "focinho" });
    expect(error?.code).toBe(NEGADO);
  });
});

describe("recriar os dados de demonstração", () => {
  test("should_deny_reset_when_visitor_calls_it", async () => {
    const { error } = await clienteVisitante().rpc("recriar_dados_de_demonstracao");
    expect(error?.code).toBe(NEGADO);
  });

  test("should_deny_reset_when_an_organization_calls_it", async () => {
    const { error } = await dora.rpc("recriar_dados_de_demonstracao");
    expect(error?.code).toBe(NEGADO);
  });
});
