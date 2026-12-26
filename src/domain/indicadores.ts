import { diasDesde } from "./texto";
import type { Adocao, Animal, HistoricoAdocoes, Organizacao, OrganizacaoPublica, Solicitacao } from "./tipos";
import { estaNaVitrine, organizacaoPublica } from "./visibilidade";

const DIAS_ESPERA_LONGA = 90;
const MESES_ANTERIORES = 5;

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

// Cada etapa inclui quem já passou por ela; encerradas contam só como recebidas.
export function contarFunil(solicitacoes: Pick<Solicitacao, "etapa">[]): EtapaFunil[] {
  const contar = (...etapas: string[]) => solicitacoes.filter((s) => etapas.includes(s.etapa)).length;
  return [
    { rotulo: "Recebidas", valor: solicitacoes.length },
    { rotulo: "Analisadas", valor: contar("analise", "visita", "adotada") },
    { rotulo: "Com visita", valor: contar("visita", "adotada") },
    { rotulo: "Adoções", valor: contar("adotada") },
  ];
}

// Média ponderada pelos totais de adoção de cada organização com histórico.
function mediaDeDias(organizacoes: Organizacao[], historico: Record<string, HistoricoAdocoes>): number {
  const comHistorico = organizacoes.filter((o) => historico[o.id]);
  const pesos = comHistorico.map((o) => total(historico[o.id].adocoes));
  return Math.round(total(comHistorico.map((o, i) => historico[o.id].diasMedios * pesos[i])) / total(pesos));
}

/** Só números agregados: nenhum dado pessoal sai daqui. */
export function indicadoresDaRede(entrada: EntradaIndicadores, agora = Date.now()): Indicadores {
  const { organizacoes, animais, adocoes, solicitacoes, historicoAdocoes } = entrada;
  const mesAtual = inicioDoMes(agora).getTime();
  const series = organizacoes.map((org) => {
    const anteriores = historicoAdocoes[org.id]?.adocoes ?? Array<number>(MESES_ANTERIORES).fill(0);
    const doMes = adocoes.filter((ad) => ad.orgId === org.id && ad.data >= mesAtual).length;
    return { org: organizacaoPublica(org), valores: [...anteriores, doMes] };
  });
  const quantidadeMeses = MESES_ANTERIORES + 1;
  const meses = Array.from({ length: quantidadeMeses }, (_, i) => inicioDoMes(agora, quantidadeMeses - 1 - i));
  return {
    meses, series,
    diasAteAdocao: mediaDeDias(organizacoes, historicoAdocoes),
    adocoesNoPeriodo: total(series.flatMap((s) => s.valores)),
    naVitrine: animais.filter(estaNaVitrine).length,
    esperandoMuito: animais.filter((a) => estaNaVitrine(a) && diasDesde(a.cadastradoEm, agora) > DIAS_ESPERA_LONGA).length,
    funil: contarFunil(solicitacoes),
  };
}
