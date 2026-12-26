import { DIA, ESPECIES, SEXOS } from "./rotulos";
import type { Animal, FaixaIdade } from "./tipos";

const MESES_POR_ANO = 12;

export function faixaIdade(meses: number): FaixaIdade {
  if (meses < 12) return "filhote";
  if (meses < 36) return "jovem";
  return meses < 84 ? "adulto" : "idoso";
}

export function textoIdade(meses: number): string {
  if (meses < MESES_POR_ANO) return meses === 1 ? "1 mês" : `${meses} meses`;
  const anos = Math.floor(meses / MESES_POR_ANO);
  return anos === 1 ? "1 ano" : `${anos} anos`;
}

export const diasDesde = (data: number, agora = Date.now()) => Math.max(0, Math.floor((agora - data) / DIA));

/** Minúsculas e sem acento, para busca e comparação de e-mail e cidade. */
export const normalizar = (texto: unknown) =>
  String(texto ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

export const plural = (n: number, um: string, varios: string) => `${n.toLocaleString("pt-BR")} ${n === 1 ? um : varios}`;

export function tempoAtras(data: number, agora = Date.now()): string {
  const dias = diasDesde(data, agora);
  if (dias === 0) return "hoje";
  if (dias === 1) return "ontem";
  return dias < 60 ? `há ${dias} dias` : `há ${Math.floor(dias / 30)} meses`;
}

export const formatarData = (data: number) =>
  new Date(data).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" }).replaceAll(" de ", " ").replace(".", "");

/** Data no formato do campo <input type="date"> (AAAA-MM-DD), no fuso local. */
export const dataParaCampo = (data: number) => new Date(data).toLocaleDateString("sv-SE");

export const resumoAnimal = (a: Pick<Animal, "especie" | "sexo" | "idadeMeses">) =>
  `${ESPECIES[a.especie]}, ${SEXOS[a.sexo].toLowerCase()}, ${textoIdade(a.idadeMeses)}`;

/** Iniciais para o selo da organização: ignora "ONG" e "Família" e palavras de uma letra. */
export const iniciais = (nome: string) =>
  nome.replace(/^(ONG|Família)\s/i, "").split(/\s+/).filter((p) => p.length > 1).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
