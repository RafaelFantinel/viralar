// Leituras que cruzam organizações, chamadas direto na API: devolvem só o que a visibilidade permite.
import type { SupabaseClient } from "@supabase/supabase-js";
import { beforeAll, describe, expect, test } from "vitest";
import { clienteDaConta, clienteVisitante, EMAILS_SEED, recriarDados } from "./ambiente";

interface LinhaAnimal { id: string; org_id: string; status: string; nivel: string; lar_id: string | null; fotos: string[] }

let dora: SupabaseClient;

beforeAll(async () => {
  await recriarDados();
  dora = await clienteDaConta(EMAILS_SEED.dora);
});

describe("vitrine pública", () => {
  test("should_return_only_available_showcase_animals_when_visitor_reads_showcase", async () => {
    const { data } = await clienteVisitante().rpc("vitrine");
    const animais = data as LinhaAnimal[];
    expect([animais.length, animais.every((a) => a.status === "disponivel" && a.nivel === "vitrine")]).toEqual([35, true]);
  });

  test("should_send_only_cover_photo_when_visitor_reads_showcase", async () => {
    const { data } = await clienteVisitante().rpc("vitrine");
    expect((data as LinhaAnimal[]).every((a) => a.fotos.length <= 1)).toBe(true);
  });

  test("should_not_return_tigre_when_visitor_asks_for_network_animal", async () => {
    const { data } = await clienteVisitante().rpc("animal_publico", { p_id: "a60" });
    expect(data).toEqual([]);
  });

  test("should_hide_foster_home_when_visitor_opens_animal_in_home", async () => {
    const { data } = await clienteVisitante().rpc("animal_publico", { p_id: "a06" });
    expect((data as LinhaAnimal[]).map((a) => a.lar_id)).toEqual([null]);
  });

  test("should_return_public_fields_only_when_visitor_lists_organizations", async () => {
    const { data } = await clienteVisitante().rpc("organizacoes_publicas");
    expect(Object.keys((data as object[])[0]).sort()).toEqual(["cidade", "cor", "criada_em", "id", "nome", "sobre", "tipo", "uf"]);
  });

  test("should_deny_network_listing_when_visitor_calls_it", async () => {
    const { error } = await clienteVisitante().rpc("animais_da_rede");
    expect(error?.code).toBe("42501");
  });
});

describe("rede entre organizações", () => {
  test("should_hide_private_and_adopted_and_own_when_dora_lists_network", async () => {
    const { data } = await dora.rpc("animais_da_rede");
    const animais = data as LinhaAnimal[];
    const ids = animais.map((a) => a.id);
    expect([ids.includes("a60"), ids.includes("a48"), ids.includes("a57"), animais.some((a) => a.org_id === "dora")]).toEqual([true, false, false, false]);
  });

  test("should_never_bring_foster_home_when_dora_reads_partner_animals", async () => {
    const { data } = await dora.rpc("animais_da_rede");
    expect((data as LinhaAnimal[]).every((a) => a.lar_id === null)).toBe(true);
  });

  test("should_not_return_private_animal_when_dora_asks_for_focinho_private", async () => {
    const { data } = await dora.rpc("animal_de_parceiro", { p_id: "a48" });
    expect(data).toEqual([]);
  });

  test("should_return_partner_profile_when_dora_asks_for_network_animal", async () => {
    const { data } = await dora.rpc("animal_de_parceiro", { p_id: "a60" });
    expect((data as LinhaAnimal[]).map((a) => a.id)).toEqual(["a60"]);
  });

  test("should_send_only_totals_when_dora_reads_network_indicators", async () => {
    const { data } = await dora.rpc("indicadores_rede");
    expect(Object.keys(data as object).sort()).toEqual(["esperandoMuito", "etapas", "naVitrine", "organizacoes"]);
  });

  test("should_deny_indicators_when_visitor_calls_them", async () => {
    const { error } = await clienteVisitante().rpc("indicadores_rede");
    expect(error?.code).toBe("42501");
  });
});
