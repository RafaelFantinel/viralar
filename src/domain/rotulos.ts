import type {
  EtapaAberta, Etapa, Especie, Experiencia, FaixaIdade, Moradia, Nivel, Porte, Sexo, Status, StatusManual, TipoMovimentacao,
} from "./tipos";

export const DIA = 86_400_000;

export const ESPECIES: Record<Especie, string> = { cao: "Cão", gato: "Gato" };
export const PORTES: Record<Porte, string> = { pequeno: "Pequeno", medio: "Médio", grande: "Grande" };
export const SEXOS: Record<Sexo, string> = { F: "Fêmea", M: "Macho" };
export const FAIXAS_IDADE: Record<FaixaIdade, string> = {
  filhote: "Filhote (até 1 ano)", jovem: "Jovem (1 a 3 anos)", adulto: "Adulto (3 a 7 anos)", idoso: "Idoso (7 anos ou mais)",
};
export const ENERGIAS: Record<string, string> = { 1: "Calma", 2: "Moderada", 3: "Alta" };
export const EXPERIENCIAS: Record<Experiencia, string> = { 0: "Primeira vez", 1: "Já teve animais", 2: "Muita experiência" };
export const MORADIAS: Record<Moradia, string> = { apartamento: "Apartamento", casa: "Casa sem quintal", casa_quintal: "Casa com quintal" };
export const STATUS: Record<Status, string> = {
  disponivel: "Disponível", reservado: "Reservado", tratamento: "Em tratamento", indisponivel: "Indisponível", adotado: "Adotado",
};
export const STATUS_MANUAIS: Record<StatusManual, string> = {
  disponivel: STATUS.disponivel, reservado: STATUS.reservado, tratamento: STATUS.tratamento, indisponivel: STATUS.indisponivel,
};

export interface DescricaoNivel { rotulo: string; icone: "lock" | "network" | "globe"; resumo: string }
export const NIVEIS: Record<Nivel, DescricaoNivel> = {
  privado: { rotulo: "Privado", icone: "lock", resumo: "Só a sua organização vê" },
  rede: { rotulo: "Rede", icone: "network", resumo: "As organizações parceiras veem" },
  vitrine: { rotulo: "Vitrine", icone: "globe", resumo: "Qualquer pessoa vê e pode se interessar" },
};

export const ETAPAS: Record<Etapa, string> = {
  nova: "Novas", analise: "Em análise", visita: "Visita marcada", adotada: "Adoção registrada", encerrada: "Encerradas",
};
export const ETAPAS_ABERTAS: readonly EtapaAberta[] = ["nova", "analise", "visita"];
export const estaAberta = (etapa: Etapa): etapa is EtapaAberta => (ETAPAS_ABERTAS as readonly Etapa[]).includes(etapa);

export const MOTIVOS_ENCERRAMENTO = [
  "Perfil não combina com o animal", "Interessado desistiu", "Sem resposta aos contatos", "Animal adotado por outra pessoa",
] as const;

export const TIPOS_MOVIMENTACAO: Record<TipoMovimentacao, string> = {
  entrada: "Entrada", status: "Status", lar: "Lar", compartilhamento: "Compartilhamento", adocao: "Adoção", devolucao: "Devolução", edicao: "Edição",
};

export const HORAS_SOZINHO: Record<string, string> = { 2: "Até 2 horas", 4: "Até 4 horas", 6: "Até 6 horas", 8: "Até 8 horas", 10: "Mais de 8 horas" };
export const RITMOS_DA_CASA: Record<string, string> = { 1: "Calmo, mais tempo em casa", 2: "Moderado, passeios diários", 3: "Agitado, exercício todo dia" };

/** Tom visual de cada status: sempre acompanhado do texto. */
export const TONS_STATUS: Record<Status, "verde" | "azul" | "ambar" | "cinza" | "roxo"> = {
  disponivel: "verde", reservado: "azul", tratamento: "ambar", indisponivel: "cinza", adotado: "roxo",
};
