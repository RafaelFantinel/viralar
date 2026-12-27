import { diasDesde } from "./texto";
import type { Adocao, Animal, Etapa, HistoricoAdocoes, Organizacao, OrganizacaoPublica, Solicitacao } from "./tipos";
import { estaNaVitrine, organizacaoPublica } from "./visibilidade";

// Repetidos em supabase/migrations (indicadores_rede); o teste de contrato compara os dois modos.
export const DIAS_ESPERA_LONGA = 90;
export const MESES_ANTERIORES = 5;

export interface SerieOrganizacao { org: OrganizacaoPublica; valores: number[] }
export interface EtapaFunil { rotulo: string; valor: number }

export interface Indicadores {
  meses: Date[];
  series: SerieOrganizacao[];
  diasAteAdocao: number;
  adocoesNoPeriodo: number;
  naVitrine: number;
  esperandoMuito: number;
  funil: EtapaFunil[];
}

export interface EntradaIndicadores {
  organizacoes: Organizacao[];
  animais: Animal[];
  adocoes: Adocao[];
  solicitacoes: Solicitacao[];
  historicoAdocoes: Record<string, HistoricoAdocoes>;
}

const inicioDoMes = (agora: number, mesesAtras = 0) => new Date(new Date(agora).getFullYear(), new Date(agora).getMonth() - mesesAtras, 1);
const total = (lista: number[]) => lista.reduce((soma, n) => soma + n, 0);

export type ContagemEtapas = Record<Etapa, number>;

// Cada etapa inclui quem já passou por ela; encerradas contam só como recebidas.
export function funilDeContagens(c: ContagemEtapas): EtapaFunil[] {
  return [
    { rotulo: "Recebidas", valor: c.nova + c.analise + c.visita + c.adotada + c.encerrada },
    { rotulo: "Analisadas", valor: c.analise + c.visita + c.adotada },
    { rotulo: "Com visita", valor: c.visita + c.adotada },
    { rotulo: "Adoções", valor: c.adotada },
  ];
}

export function contarEtapas(solicitacoes: Pick<Solicitacao, "etapa">[]): ContagemEtapas {
  const contagem: ContagemEtapas = { nova: 0, analise: 0, visita: 0, adotada: 0, encerrada: 0 };
  solicitacoes.forEach((s) => { contagem[s.etapa] += 1; });
  return contagem;
}

export const contarFunil = (solicitacoes: Pick<Solicitacao, "etapa">[]): EtapaFunil[] => funilDeContagens(contarEtapas(solicitacoes));

/** O que o servidor consegue somar sem expor ninguém: a base para montar os indicadores. */
export interface AgregadoOrganizacao {
  org: OrganizacaoPublica;
  /** Adoções dos meses anteriores e, por último, as do mês atual. */
  valores: number[];
  /** Média de dias até a adoção e quantas adoções entram nela; null sem histórico. */
  diasMedios: number | null;
  pesoDias: number;
}

export interface AgregadosRede {
  organizacoes: AgregadoOrganizacao[];
  naVitrine: number;
  esperandoMuito: number;
  funil: EtapaFunil[];
}

/** Conta a partir dos registros; no modo real, a mesma conta é feita no banco. */
export function contarAgregados(entrada: EntradaIndicadores, agora = Date.now()): AgregadosRede {
  const { organizacoes, animais, adocoes, solicitacoes, historicoAdocoes } = entrada;
  const mesAtual = inicioDoMes(agora).getTime();
  const naVitrine = animais.filter(estaNaVitrine);
  return {
    organizacoes: organizacoes.map((org) => {
      const historico = historicoAdocoes[org.id];
      const anteriores = historico?.adocoes ?? Array<number>(MESES_ANTERIORES).fill(0);
      const doMes = adocoes.filter((ad) => ad.orgId === org.id && ad.data >= mesAtual).length;
      return { org: organizacaoPublica(org), valores: [...anteriores, doMes], diasMedios: historico?.diasMedios ?? null, pesoDias: historico ? total(historico.adocoes) : 0 };
    }),
    naVitrine: naVitrine.length,
    esperandoMuito: naVitrine.filter((a) => diasDesde(a.cadastradoEm, agora) > DIAS_ESPERA_LONGA).length,
    funil: contarFunil(solicitacoes),
  };
}

// Média ponderada pelos totais de adoção de cada organização com histórico; sem histórico, zero.
function mediaDeDias(organizacoes: AgregadoOrganizacao[]): number {
  const comHistorico = organizacoes.filter((o) => o.diasMedios !== null && o.pesoDias > 0);
  const pesos = total(comHistorico.map((o) => o.pesoDias));
  return pesos ? Math.round(total(comHistorico.map((o) => o.diasMedios! * o.pesoDias)) / pesos) : 0;
}

/** Só números agregados: nenhum dado pessoal entra ou sai daqui. */
export function montarIndicadores(agregados: AgregadosRede, agora = Date.now()): Indicadores {
  const quantidadeMeses = MESES_ANTERIORES + 1;
  const series = agregados.organizacoes.map(({ org, valores }) => ({ org, valores }));
  return {
    meses: Array.from({ length: quantidadeMeses }, (_, i) => inicioDoMes(agora, quantidadeMeses - 1 - i)),
    series,
    diasAteAdocao: mediaDeDias(agregados.organizacoes),
    adocoesNoPeriodo: total(series.flatMap((s) => s.valores)),
    naVitrine: agregados.naVitrine,
    esperandoMuito: agregados.esperandoMuito,
    funil: agregados.funil,
  };
}

export const indicadoresDaRede = (entrada: EntradaIndicadores, agora = Date.now()): Indicadores =>
  montarIndicadores(contarAgregados(entrada, agora), agora);
