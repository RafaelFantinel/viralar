// Solicitações e adoção chamadas direto na API.
import type { SupabaseClient } from "@supabase/supabase-js";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { clienteAdmin, clienteDaConta, EMAILS_SEED, executarSql, recriarDados } from "./ambiente";

const NAO_EXISTE = "Este registro não existe no seu ambiente.";
const solicitacao = async (id: string) => (await clienteAdmin().from("solicitacoes").select("etapa, motivo").eq("id", id).single()).data;
const statusDe = async (id: string) => (await clienteAdmin().from("animais").select("status").eq("id", id).single()).data?.status;
const agora = () => new Date().toISOString();

let dora: SupabaseClient;
let focinho: SupabaseClient;

beforeEach(async () => {
  await recriarDados();
  [dora, focinho] = await Promise.all([clienteDaConta(EMAILS_SEED.dora), clienteDaConta(EMAILS_SEED.focinho)]);
});

describe("solicitação de outra organização", () => {
  test.each([
    ["mover_solicitacao", { p_id: "s1", p_etapa: "analise" }],
    ["anotar", { p_id: "s1", p_anotacoes: "invasão" }],
    ["encerrar", { p_id: "s1", p_motivo: "Interessado desistiu" }],
    ["retirar_outros_animais", { p_id: "s1" }],
    ["excluir_solicitacao", { p_id: "s1" }],
    ["registrar_adocao", { p_id: "s1", p_data: new Date().toISOString(), p_observacoes: "" }],
    ["registrar_devolucao", { p_adocao_id: "ad1" }],
  ])("should_refuse_%s_when_dora_acts_on_focinho_request", async (funcao, argumentos) => {
    const { error } = await dora.rpc(funcao, argumentos);
    expect([error?.message, await solicitacao("s1")]).toEqual([NAO_EXISTE, { etapa: "nova", motivo: "" }]);
  });
});

describe("registrar adoção", () => {
  test("should_change_everything_together_when_adoption_is_registered", async () => {
    const { data, error } = await focinho.rpc("registrar_adocao", { p_id: "s4", p_data: agora(), p_observacoes: "" });
    expect(error).toBeNull();
    expect([data.encerradas, (await solicitacao("s4"))?.etapa, await statusDe("a65"), (await solicitacao("s5"))?.motivo])
      .toEqual([1, "adotada", "adotado", "Animal adotado por outra pessoa"]);
  });

  test("should_refuse_future_date_when_adoption_is_registered", async () => {
    const amanha = new Date(Date.now() + 86_400_000).toISOString();
    const { error } = await focinho.rpc("registrar_adocao", { p_id: "s4", p_data: amanha, p_observacoes: "" });
    expect(error?.message).toBe("Use uma data até hoje.");
  });

  describe("falha no meio", () => {
    // Uma gravação de adoção que falha depois de a solicitação e o animal já terem mudado na transação.
    beforeEach(() => executarSql(
      "create function public.falhar_teste() returns trigger language plpgsql as $$ begin raise exception 'falha de teste'; end $$",
      "create trigger falhar_teste before insert on public.adocoes for each row execute function public.falhar_teste()",
    ));
    afterEach(() => executarSql("drop trigger if exists falhar_teste on public.adocoes", "drop function if exists public.falhar_teste()"));

    test("should_keep_request_animal_and_others_when_adoption_fails_midway", async () => {
      const estado = async () => [await solicitacao("s4"), await statusDe("a65"), await solicitacao("s5")];
      const antes = await estado();
      const { error } = await focinho.rpc("registrar_adocao", { p_id: "s4", p_data: agora(), p_observacoes: "" });
      expect([error?.message, ...(await estado())]).toEqual(["falha de teste", ...antes]);
    });
  });
});
