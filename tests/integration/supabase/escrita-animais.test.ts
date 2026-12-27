// Funções de escrita de animais e lares chamadas direto na API, como faria quem tem a chave pública.
import type { SupabaseClient } from "@supabase/supabase-js";
import { beforeEach, describe, expect, test } from "vitest";
import { clienteAdmin, clienteDaConta, clienteSemOrganizacao, clienteVisitante, EMAILS_SEED, recriarDados } from "./ambiente";

const NAO_EXISTE = "Este registro não existe no seu ambiente.";
const statusDe = async (id: string) => (await clienteAdmin().from("animais").select("status").eq("id", id).single()).data?.status;
const larDe = async (id: string) => (await clienteAdmin().from("animais").select("lar_id").eq("id", id).single()).data?.lar_id;

let dora: SupabaseClient;
let focinho: SupabaseClient;

beforeEach(async () => {
  await recriarDados();
  [dora, focinho] = await Promise.all([clienteDaConta(EMAILS_SEED.dora), clienteDaConta(EMAILS_SEED.focinho)]);
});

describe("animais de outra organização", () => {
  test("should_refuse_and_keep_tonha_when_dora_changes_her_status", async () => {
    const { error } = await dora.rpc("mudar_status", { p_id: "a21", p_status: "reservado" });
    expect([error?.message, await statusDe("a21")]).toEqual([NAO_EXISTE, "disponivel"]);
  });

  test.each([
    ["mudar_nivel", { p_id: "a21", p_nivel: "privado" }],
    ["mover_para_lar", { p_id: "a21", p_lar_id: null }],
    ["excluir_animal", { p_id: "a21" }],
    ["editar_animal", { p_id: "a21", campos: {} }],
  ])("should_refuse_%s_when_animal_belongs_to_focinho", async (funcao, argumentos) => {
    const { error } = await dora.rpc(funcao, argumentos);
    expect(error?.message).toBe(NAO_EXISTE);
  });

  test("should_ask_to_sign_in_when_account_has_no_organization", async () => {
    const { error } = await (await clienteSemOrganizacao()).rpc("mudar_status", { p_id: "a21", p_status: "reservado" });
    expect(error?.message).toBe("Entre na sua conta para continuar.");
  });

  test("should_deny_writes_when_visitor_calls_them", async () => {
    const { error } = await clienteVisitante().rpc("mudar_status", { p_id: "a21", p_status: "reservado" });
    expect(error?.code).toBe("42501");
  });
});

describe("status adotado", () => {
  test("should_refuse_when_focinho_sets_adopted_directly", async () => {
    const { error } = await focinho.rpc("mudar_status", { p_id: "a21", p_status: "adotado" });
    expect([error?.message, await statusDe("a21")]).toEqual(["Use o registro de adoção ou de devolução para isso.", "disponivel"]);
  });

  test("should_refuse_when_new_animal_is_created_already_adopted", async () => {
    const campos = { nome: "Bento", especie: "cao", sexo: "M", porte: "medio", idade_meses: 12, raca: "SRD", energia: 2, horas_sozinho: 6,
      precisa_quintal: false, experiencia: 0, castrado: false, vacinado: false, vermifugado: false, status: "adotado", nivel: "vitrine" };
    const { error } = await focinho.rpc("salvar_animal", { campos });
    expect(error?.message).toBe("Use o registro de adoção ou de devolução para isso.");
  });
});

describe("lares", () => {
  test("should_refuse_home_of_dora_when_focinho_moves_animal_there", async () => {
    const { error } = await focinho.rpc("mover_para_lar", { p_id: "a21", p_lar_id: "l7" });
    expect([error?.message, await larDe("a21")]).toEqual([NAO_EXISTE, null]);
  });

  test("should_refuse_full_home_when_focinho_moves_animal", async () => {
    const { error } = await focinho.rpc("mover_para_lar", { p_id: "a21", p_lar_id: "l1" });
    expect(error?.message).toMatch(/sem vaga/);
  });

  test("should_refuse_home_that_does_not_take_dogs_when_focinho_moves_dog", async () => {
    const { error } = await focinho.rpc("mover_para_lar", { p_id: "a21", p_lar_id: "l3" });
    expect(error?.message).toMatch(/não recebe cães/);
  });

  test("should_refuse_when_dora_deletes_home_of_focinho", async () => {
    const { error } = await dora.rpc("excluir_lar", { p_id: "l1" });
    const { count } = await clienteAdmin().from("lares").select("*", { count: "exact", head: true }).eq("id", "l1");
    expect([error?.message, count]).toEqual([NAO_EXISTE, 1]);
  });

  test("should_keep_each_home_in_its_own_environment_when_two_orgs_create_homes", async () => {
    const lar = { nome: "Casa da Bia", bairro: "Centro", cidade: "Itu", telefone: "(11) 91234-5678", capacidade: 2, aceita: ["gato"], ativo: true, obs: "" };
    await Promise.all([dora.rpc("salvar_lar", { campos: lar }), focinho.rpc("salvar_lar", { campos: { ...lar, nome: "Casa do Leo" } })]);
    const [deDora, deFocinho] = await Promise.all([dora.from("lares").select("nome"), focinho.from("lares").select("nome")]);
    const nomes = (r: typeof deDora) => r.data!.map((l) => l.nome);
    expect([nomes(deDora).includes("Casa da Bia"), nomes(deDora).includes("Casa do Leo"), nomes(deFocinho).includes("Casa do Leo"), nomes(deFocinho).includes("Casa da Bia")])
      .toEqual([true, false, true, false]);
  });
});
