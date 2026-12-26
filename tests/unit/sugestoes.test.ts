import { describe, expect, test } from "vitest";
import { cruzarComInteressados, motivosDoPar, sugerirPares } from "@/domain/sugestoes";
import { estaNaVitrine } from "@/domain/visibilidade";
import { criarDadosIniciais } from "@/infrastructure/mock/dados-iniciais";
import { AGORA, perfilBase } from "../integration/apoio";

const dados = criarDadosIniciais(AGORA);
const vitrine = dados.animais.filter(estaNaVitrine);

describe("Encontrar meu par", () => {
  test("should_suggest_at_most_nine_when_many_animals_fit", () => {
    const { pares } = sugerirPares({ ...perfilBase, especie: "" }, vitrine, dados.organizacoes);
    expect(pares).toHaveLength(9);
  });

  test("should_leave_out_animals_with_impediment_when_house_has_children", () => {
    const perfil = { ...perfilBase, criancas: true };
    const { pares, fora } = sugerirPares(perfil, vitrine, dados.organizacoes);
    expect({ faisca: pares.some((p) => p.animal.nome === "Faísca"), fora }).toEqual({ faisca: false, fora: 1 });
  });

  test("should_only_suggest_chosen_species_when_species_is_set", () => {
    const { pares } = sugerirPares({ ...perfilBase, especie: "gato" }, vitrine, dados.organizacoes);
    expect(pares.every((p) => p.animal.especie === "gato")).toBe(true);
  });

  test("should_order_by_score_then_longest_wait_when_listing", () => {
    const { pares } = sugerirPares(perfilBase, vitrine, dados.organizacoes);
    const ordenado = pares.every((p, i) => i === 0 || pares[i - 1].nota > p.nota
      || (pares[i - 1].nota === p.nota && pares[i - 1].animal.cadastradoEm <= p.animal.cadastradoEm));
    expect(ordenado).toBe(true);
  });

  test("should_skip_species_and_size_when_picking_strong_reasons", () => {
    const { fortes } = motivosDoPar([
      { nome: "Espécie", peso: 20, nota: 1, texto: "" }, { nome: "Ritmo", peso: 20, nota: 1, texto: "" },
      { nome: "Distância", peso: 5, nota: 0.5, texto: "" }, { nome: "Moradia", peso: 15, nota: 0.1, texto: "" },
    ]);
    expect(fortes.map((c) => c.nome)).toEqual(["Ritmo"]);
  });
});

describe("Compatibilidade cruzada", () => {
  const daFocinho = <T extends { orgId: string }>(lista: T[]) => lista.filter((i) => i.orgId === "focinho");
  const cruzamento = cruzarComInteressados(daFocinho(dados.animais), daFocinho(dados.solicitacoes), dados.organizacoes);

  test("should_cross_only_available_animals_when_listing", () => {
    expect(cruzamento.every((c) => c.animal.status === "disponivel")).toBe(true);
  });

  test("should_pair_only_open_requests_of_same_species_when_crossing", () => {
    const pares = cruzamento.flatMap((c) => c.pares.map((p) => [c.animal.especie, p.solicitacao] as const));
    expect(pares.every(([especie, s]) => ["nova", "analise", "visita"].includes(s.etapa) && (!s.perfil.especie || s.perfil.especie === especie))).toBe(true);
  });

  test("should_include_people_who_asked_for_another_animal_when_crossing", () => {
    const tonha = cruzamento.find((c) => c.animal.nome === "Tonha")!;
    expect(tonha.pares.some((p) => p.solicitacao.animalId !== tonha.animal.id)).toBe(true);
  });

  test("should_leave_out_people_who_only_want_the_requested_animal_when_crossing", () => {
    const marcos = cruzamento.filter((c) => c.pares.some((p) => p.solicitacao.nome === "Marcos Vieira")).map((c) => c.animal.nome);
    expect(marcos).toEqual(["Faísca"]);
  });

  test("should_list_nothing_to_cross_when_there_are_no_requests", () => {
    expect(cruzarComInteressados(daFocinho(dados.animais), [], dados.organizacoes).every((c) => !c.pares.length)).toBe(true);
  });
});
