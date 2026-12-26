import { describe, expect, test } from "vitest";
import { pendenciasDoInicio } from "@/domain/pendencias";
import { criarDadosIniciais } from "@/infrastructure/mock/dados-iniciais";
import { AGORA } from "../integration/apoio";

const dados = criarDadosIniciais(AGORA);
const daOrg = (orgId: string) => ({
  animais: dados.animais.filter((a) => a.orgId === orgId),
  solicitacoes: dados.solicitacoes.filter((s) => s.orgId === orgId),
  lares: dados.lares.filter((l) => l.orgId === orgId),
});

describe("Pendências do Início", () => {
  test("should_list_nothing_when_organization_is_empty", () => {
    expect(pendenciasDoInicio({ animais: [], solicitacoes: [], lares: [] }, AGORA)).toEqual([]);
  });

  test("should_count_unanswered_requests_when_there_are_new_ones", () => {
    const semResposta = pendenciasDoInicio(daOrg("focinho"), AGORA).find((p) => p.tipo === "sem-resposta");
    expect(semResposta).toMatchObject({ quantidade: 3 });
  });

  test("should_warn_about_foster_home_when_it_ends_within_two_weeks_and_is_occupied", () => {
    const lares = pendenciasDoInicio(daOrg("focinho"), AGORA).filter((p) => p.tipo === "lar-vencendo");
    expect(lares.map((p) => p.tipo === "lar-vencendo" && p.lar.nome)).toEqual(["Helena Sato"]);
  });

  test("should_list_long_waiting_animals_when_nobody_asked_for_them", () => {
    const espera = pendenciasDoInicio(daOrg("focinho"), AGORA).find((p) => p.tipo === "espera-longa");
    const nomes = espera?.tipo === "espera-longa" ? espera.animais.map((a) => a.nome) : [];
    // Tonha, Fred e Mingau também esperam há mais de 90 dias, mas têm interessados em aberto.
    expect(nomes).toEqual(["Barão", "Sombra"]);
  });
});
