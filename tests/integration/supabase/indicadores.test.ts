// Os agregados do banco têm de bater com os do domínio, que o modo demonstração usa, sobre os mesmos dados.
import { beforeAll, describe, expect, test } from "vitest";
import { contarAgregados, montarIndicadores } from "@/domain/indicadores";
import { criarDadosIniciais } from "@/infrastructure/mock/dados-iniciais";
import { agregadosDoBanco, type IndicadoresDoBanco } from "@/infrastructure/supabase/indicadores";
import { clienteDaConta, EMAILS_SEED, recriarDados } from "./ambiente";

// O banco conta os meses no fuso do Brasil; o navegador do modo demonstração também.
process.env.TZ = "America/Sao_Paulo";

const porOrganizacao = <T extends { organizacoes: { org: { id: string } }[] }>(a: T) =>
  ({ ...a, organizacoes: [...a.organizacoes].sort((x, y) => x.org.id.localeCompare(y.org.id)) });

let doBanco: IndicadoresDoBanco;

beforeAll(async () => {
  await recriarDados();
  const { data, error } = await (await clienteDaConta(EMAILS_SEED.dora)).rpc("indicadores_rede");
  if (error) throw error;
  doBanco = data as IndicadoresDoBanco;
});

describe("indicadores nos dois modos", () => {
  test("should_count_the_initial_network_when_reading_from_database", () => {
    const { naVitrine, adocoesNoPeriodo } = montarIndicadores(agregadosDoBanco(doBanco));
    expect({ naVitrine, temAdocoes: adocoesNoPeriodo > 0 }).toEqual({ naVitrine: 35, temAdocoes: true });
  });

  test("should_match_domain_aggregates_when_both_modes_have_initial_data", () => {
    const agora = Date.now();
    expect(porOrganizacao(agregadosDoBanco(doBanco))).toEqual(porOrganizacao(contarAgregados(criarDadosIniciais(agora), agora)));
  });

  test("should_show_same_network_numbers_when_both_modes_have_initial_data", () => {
    const agora = Date.now();
    const { diasAteAdocao, adocoesNoPeriodo, naVitrine, esperandoMuito, funil } = montarIndicadores(agregadosDoBanco(doBanco), agora);
    const doMock = montarIndicadores(contarAgregados(criarDadosIniciais(agora), agora), agora);
    expect({ diasAteAdocao, adocoesNoPeriodo, naVitrine, esperandoMuito, funil })
      .toEqual({ diasAteAdocao: doMock.diasAteAdocao, adocoesNoPeriodo: doMock.adocoesNoPeriodo, naVitrine: doMock.naVitrine, esperandoMuito: doMock.esperandoMuito, funil: doMock.funil });
  });
});
