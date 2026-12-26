// O que o Início do painel destaca para a organização resolver.
import { ocupacaoDoLar } from "./lares";
import { DIA, estaAberta } from "./rotulos";
import { diasDesde } from "./texto";
import type { Animal, Lar, Solicitacao } from "./tipos";
import { estaNaVitrine } from "./visibilidade";

export const DIAS_LAR_VENCENDO = 14;
export const DIAS_ESPERA_LONGA = 90;

export type Pendencia =
  | { tipo: "sem-resposta"; quantidade: number; maisAntiga: number }
  | { tipo: "lar-vencendo"; lar: Lar; dias: number; ocupantes: number }
  | { tipo: "espera-longa"; animais: Animal[] };

interface DadosDaOrg { animais: Animal[]; solicitacoes: Solicitacao[]; lares: Lar[] }

export const larVencendo = (lar: Pick<Lar, "disponivelAte">, agora: number) =>
  lar.disponivelAte !== null && lar.disponivelAte - agora < DIAS_LAR_VENCENDO * DIA;

export function pendenciasDoInicio({ animais, solicitacoes, lares }: DadosDaOrg, agora = Date.now()): Pendencia[] {
  const lista: Pendencia[] = [];
  const novas = solicitacoes.filter((s) => s.etapa === "nova");
  if (novas.length) lista.push({ tipo: "sem-resposta", quantidade: novas.length, maisAntiga: Math.min(...novas.map((s) => s.criadaEm)) });
  for (const lar of lares) {
    const ocupantes = ocupacaoDoLar(lar, animais);
    if (!lar.ativo || !larVencendo(lar, agora) || !ocupantes) continue;
    lista.push({ tipo: "lar-vencendo", lar, ocupantes, dias: Math.max(0, Math.ceil((lar.disponivelAte! - agora) / DIA)) });
  }
  const comInteressado = new Set(solicitacoes.filter((s) => estaAberta(s.etapa)).map((s) => s.animalId));
  const esquecidos = animais.filter((a) => estaNaVitrine(a) && diasDesde(a.cadastradoEm, agora) > DIAS_ESPERA_LONGA && !comInteressado.has(a.id));
  if (esquecidos.length) lista.push({ tipo: "espera-longa", animais: esquecidos });
  return lista;
}
