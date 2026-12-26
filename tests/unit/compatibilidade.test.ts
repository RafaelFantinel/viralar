import { describe, expect, test } from "vitest";
import { calcularCompatibilidade, classificarNota } from "@/domain/compatibilidade";
import type { Perfil } from "@/domain/tipos";
import { criarDadosIniciais } from "@/infrastructure/mock/dados-iniciais";

const dados = criarDadosIniciais(new Date(2026, 5, 15, 12).getTime());
const animal = (id: string) => dados.animais.find((a) => a.id === id)!;
const perfilBase: Perfil = {
  especie: "cao", porte: "", moradia: "casa_quintal", horasSozinho: 4, criancas: false, caes: false, gatos: false, energia: 2, experiencia: 2, cidade: "Campinas",
};

describe("compatibilidade", () => {
  test("should_cap_score_when_animal_cannot_live_with_children", () => {
    const { nota } = calcularCompatibilidade({ ...perfilBase, criancas: true, energia: 3 }, animal("a43"), "Campinas");
    expect(nota).toBeLessThanOrEqual(35);
  });

  test("should_score_100_when_every_criterion_matches", () => {
    expect(calcularCompatibilidade(perfilBase, animal("a35"), "Campinas").nota).toBe(100);
  });

  test("should_list_impediment_when_animal_does_not_live_with_children", () => {
    const { impedimentos } = calcularCompatibilidade({ ...perfilBase, criancas: true }, animal("a43"), "Campinas");
    expect(impedimentos.map((c) => c.nome)).toEqual(["Crianças"]);
  });

  test("should_leave_unasked_criteria_out_when_profile_has_no_preference", () => {
    const { criterios } = calcularCompatibilidade({ ...perfilBase, especie: "", cidade: "" }, animal("a35"), "Campinas");
    expect(criterios.map((c) => c.nome)).toEqual(["Ritmo", "Tempo sozinho", "Moradia", "Experiência"]);
  });

  test("should_give_half_score_when_coexistence_was_not_tested", () => {
    // Canela (a35) ainda não foi testada com gatos
    const gatos = calcularCompatibilidade({ ...perfilBase, gatos: true }, animal("a35"), "Campinas").criterios.find((c) => c.nome === "Gatos");
    expect(gatos?.nota).toBe(0.5);
  });

  test("should_classify_score_bands_when_score_crosses_thresholds", () => {
    expect([80, 79, 60, 59].map((n) => classificarNota(n).rotulo)).toEqual(["Alta", "Média", "Média", "Baixa"]);
  });
});
