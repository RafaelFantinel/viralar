// "Encontrar meu par": quais animais da vitrine combinam com as respostas da pessoa.
import { calcularCompatibilidade, type Compatibilidade, type Criterio } from "./compatibilidade";
import { estaAberta } from "./rotulos";
import type { Animal, OrganizacaoPublica, Perfil, Solicitacao } from "./tipos";

export const MAXIMO_SUGESTOES = 9;
const NOTA_DE_ATENCAO = 0.6;
const MOTIVOS_FORTES = 2;
const CRITERIOS_OBVIOS = ["Espécie", "Porte"];

export interface Par extends Compatibilidade { animal: Animal }

export interface Sugestoes {
  pares: Par[];
  /** Animais tirados da lista por impedimento de convivência com quem já vive na casa. */
  fora: number;
}

/** Impedimentos tiram o animal da lista em vez de só baixar a nota; no empate, quem espera há mais tempo vem antes. */
export function sugerirPares(perfil: Perfil, vitrine: Animal[], organizacoes: OrganizacaoPublica[]): Sugestoes {
  const cidadeDe = Object.fromEntries(organizacoes.map((o) => [o.id, o.cidade]));
  const avaliados = vitrine
    .filter((a) => !perfil.especie || a.especie === perfil.especie)
    .map((animal) => ({ animal, ...calcularCompatibilidade(perfil, animal, cidadeDe[animal.orgId]) }));
  const pares = avaliados
    .filter((p) => !p.impedimentos.length)
    .sort((a, b) => b.nota - a.nota || a.animal.cadastradoEm - b.animal.cadastradoEm)
    .slice(0, MAXIMO_SUGESTOES);
  return { pares, fora: avaliados.length - avaliados.filter((p) => !p.impedimentos.length).length };
}

/** Até dois motivos fortes e um ponto de atenção, para explicar cada sugestão. */
export function motivosDoPar(criterios: Criterio[]): { fortes: Criterio[]; atencao?: Criterio } {
  return {
    fortes: criterios.filter((c) => c.nota === 1 && !CRITERIOS_OBVIOS.includes(c.nome)).slice(0, MOTIVOS_FORTES),
    atencao: criterios.find((c) => c.nota < NOTA_DE_ATENCAO && c.nome !== "Distância"),
  };
}

export interface ParInteressado extends Compatibilidade { solicitacao: Solicitacao }
export interface Cruzamento { animal: Animal; pares: ParInteressado[] }

/**
 * Compatibilidade cruzada: cada animal disponível contra todos os interessados abertos que procuram a mesma espécie
 * (ou qualquer uma). Quem pediu outro animal só entra se aceitou ser considerado para mais de um. Animais com o melhor par vêm primeiro; no empate, quem espera há mais tempo.
 */
export function cruzarComInteressados(animais: Animal[], solicitacoes: Solicitacao[], organizacoes: OrganizacaoPublica[]): Cruzamento[] {
  const cidadeDe = Object.fromEntries(organizacoes.map((o) => [o.id, o.cidade]));
  const abertas = solicitacoes.filter((s) => estaAberta(s.etapa));
  return animais
    .filter((a) => a.status === "disponivel")
    .map((animal) => ({
      animal,
      pares: abertas
        .filter((s) => s.animalId === animal.id || s.outrosAnimais)
        .filter((s) => !s.perfil.especie || s.perfil.especie === animal.especie)
        .map((solicitacao) => ({ solicitacao, ...calcularCompatibilidade(solicitacao.perfil, animal, cidadeDe[animal.orgId]) }))
        .sort((a, b) => b.nota - a.nota),
    }))
    .sort((x, y) => (y.pares[0]?.nota ?? 0) - (x.pares[0]?.nota ?? 0) || x.animal.cadastradoEm - y.animal.cadastradoEm);
}
