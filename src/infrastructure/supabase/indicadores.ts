import { funilDeContagens, type AgregadoOrganizacao, type AgregadosRede, type ContagemEtapas } from "@/domain/indicadores";

/** O que a função indicadores_rede() devolve: os agregados, com o funil ainda como contagem por etapa. */
export interface IndicadoresDoBanco {
  organizacoes: AgregadoOrganizacao[];
  naVitrine: number;
  esperandoMuito: number;
  etapas: ContagemEtapas;
}

export const agregadosDoBanco = ({ organizacoes, naVitrine, esperandoMuito, etapas }: IndicadoresDoBanco): AgregadosRede =>
  ({ organizacoes, naVitrine, esperandoMuito, funil: funilDeContagens(etapas) });
