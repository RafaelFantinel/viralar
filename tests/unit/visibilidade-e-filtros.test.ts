import { describe, expect, test } from "vitest";
import { filtrarAnimais } from "@/domain/filtros";
import { faixaIdade, normalizar, textoIdade } from "@/domain/texto";
import { estaNaVitrine, podeVer } from "@/domain/visibilidade";
import { criarDadosIniciais } from "@/infrastructure/mock/dados-iniciais";

const AGORA = new Date(2026, 5, 15, 12).getTime();
const dados = criarDadosIniciais(AGORA);
const animal = (id: string) => dados.animais.find((a) => a.id === id)!;

describe("visibilidade", () => {
  test("should_hide_private_animal_when_viewer_is_another_org", () => {
    // Arrange: Zeca (a48) é Privado da ONG Focinho Livre
    const zeca = animal("a48");
    // Act + Assert
    expect(podeVer(zeca, "dora")).toBe(false);
  });

  test("should_show_network_animal_only_when_viewer_is_logged_org", () => {
    const tigre = animal("a60");
    expect([podeVer(tigre, "dora"), podeVer(tigre, null)]).toEqual([true, false]);
  });

  test("should_hide_adopted_animal_when_viewer_is_partner_org", () => {
    expect(podeVer(animal("a57"), "dora")).toBe(false);
  });

  test("should_show_own_private_animal_when_viewer_is_owner", () => {
    expect(podeVer(animal("a48"), "focinho")).toBe(true);
  });

  test("should_keep_out_of_showcase_when_status_is_not_available", () => {
    expect(estaNaVitrine({ status: "reservado", nivel: "vitrine" })).toBe(false);
  });
});

describe("filtros", () => {
  test("should_ignore_accents_when_searching", () => {
    const nomes = filtrarAnimais(dados.animais, { busca: "perola" }, dados.organizacoes).map((a) => a.nome);
    expect(nomes).toEqual(["Pérola"]);
  });

  test("should_combine_filters_when_several_groups_are_selected", () => {
    const achados = filtrarAnimais(dados.animais, { especie: ["gato"], org: ["dora"], status: ["disponivel"], nivel: ["vitrine"] }, dados.organizacoes);
    expect(achados.every((a) => a.especie === "gato" && a.orgId === "dora")).toBe(true);
  });

  test("should_require_true_coexistence_when_filtering_by_convivio", () => {
    const achados = filtrarAnimais(dados.animais, { convivio: ["gatos"] }, dados.organizacoes);
    expect(achados.every((a) => a.gatos === true)).toBe(true);
  });

  test("should_filter_by_city_of_owner_org_when_city_is_selected", () => {
    const achados = filtrarAnimais(dados.animais, { cidade: ["Jundiaí"] }, dados.organizacoes);
    expect(new Set(achados.map((a) => a.orgId))).toEqual(new Set(["caio"]));
  });
});

describe("texto", () => {
  test("should_classify_age_band_when_months_cross_limits", () => {
    expect([11, 12, 36, 84].map(faixaIdade)).toEqual(["filhote", "jovem", "adulto", "idoso"]);
  });

  test("should_write_age_in_years_when_age_is_one_year_or_more", () => {
    expect([1, 5, 12, 30].map(textoIdade)).toEqual(["1 mês", "5 meses", "1 ano", "2 anos"]);
  });

  test("should_remove_accents_and_case_when_normalizing", () => {
    expect(normalizar("  ANA@Émail.example ")).toBe("ana@email.example");
  });
});
