import { describe, expect, test } from "vitest";
import { contarFunil, indicadoresDaRede, montarIndicadores } from "@/domain/indicadores";
import { motivoParaNaoReceber, ocupacaoDoLar } from "@/domain/lares";
import type { Organizacao } from "@/domain/tipos";
import { criarDadosIniciais } from "@/infrastructure/mock/dados-iniciais";

const AGORA = new Date(2026, 5, 15, 12).getTime();
const novosDados = () => criarDadosIniciais(AGORA);

describe("lares", () => {
  test("should_count_occupants_when_animals_live_in_home", () => {
    const dados = novosDados();
    expect(ocupacaoDoLar(dados.lares.find((l) => l.id === "l1")!, dados.animais)).toBe(3);
  });

  test("should_refuse_paused_home_when_moving_animal", () => {
    const dados = novosDados();
    const lar = dados.lares.find((l) => l.id === "l4")!;
    expect(motivoParaNaoReceber(lar, dados.animais.find((a) => a.id === "a21")!, dados.animais)).toBe("Lar pausado");
  });

  test("should_accept_animal_already_in_home_when_home_is_full", () => {
    const dados = novosDados();
    const lar = dados.lares.find((l) => l.id === "l1")!;
    expect(motivoParaNaoReceber(lar, dados.animais.find((a) => a.id === "a06")!, dados.animais)).toBe("");
  });
});

describe("indicadores", () => {
  test("should_count_new_adoption_in_current_month_when_registered", () => {
    const dados = novosDados();
    const antes = indicadoresDaRede(dados, AGORA).adocoesNoPeriodo;
    dados.adocoes.push({ id: "ad9", orgId: "focinho", animalId: "a65", solicitacaoId: "s4", adotante: "Igor Bastos", cidade: "Campinas", data: AGORA, observacoes: "" });
    expect(indicadoresDaRede(dados, AGORA).adocoesNoPeriodo).toBe(antes + 1);
  });

  test("should_compute_indicators_when_org_is_new_and_empty", () => {
    const dados = novosDados();
    const nova: Organizacao = { ...dados.organizacoes[0], id: "nova", nome: "Nova", cidade: "Itu", email: "nova@x.example" };
    dados.organizacoes.push(nova);
    expect(indicadoresDaRede(dados, AGORA).series.at(-1)!.valores).toEqual([0, 0, 0, 0, 0, 0]);
  });

  test("should_list_six_months_ending_in_current_when_computing_series", () => {
    const { meses } = indicadoresDaRede(novosDados(), AGORA);
    expect(meses.map((m) => m.getMonth())).toEqual([0, 1, 2, 3, 4, 5]);
  });

  test("should_weight_average_days_by_adoptions_when_orgs_have_history", () => {
    // (58*21 + 71*9 + 46*14) / 44 = 2501 / 44 = 56,8
    expect(indicadoresDaRede(novosDados(), AGORA).diasAteAdocao).toBe(57);
  });

  test("should_show_zero_days_when_network_has_no_adoption_history", () => {
    const vazios = { organizacoes: [], naVitrine: 0, esperandoMuito: 0, funil: contarFunil([]) };
    const { diasAteAdocao, adocoesNoPeriodo, meses } = montarIndicadores(vazios, AGORA);
    expect({ diasAteAdocao, adocoesNoPeriodo, meses: meses.length }).toEqual({ diasAteAdocao: 0, adocoesNoPeriodo: 0, meses: 6 });
  });

  test("should_count_each_stage_with_later_ones_when_building_funnel", () => {
    const funil = contarFunil([{ etapa: "nova" }, { etapa: "analise" }, { etapa: "visita" }, { etapa: "adotada" }, { etapa: "encerrada" }]);
    expect(funil.map((e) => e.valor)).toEqual([5, 3, 2, 1]);
  });
});
