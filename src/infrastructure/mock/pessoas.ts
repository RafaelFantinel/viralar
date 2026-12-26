// Textos que citam alguém guardam só o id: ao excluir a pessoa, o nome some de todo o histórico.
import type { DadosDaRede } from "@/domain/tipos";

export const MARCA_PESSOA = "{pessoa}";
export const PESSOA_REMOVIDA = "pessoa removida";

export function preencherNomes<T extends { texto: string; pessoaId?: string }>(lista: T[], { solicitacoes, lares }: Pick<DadosDaRede, "solicitacoes" | "lares">): T[] {
  const nomes = new Map([...solicitacoes, ...lares].map((p) => [p.id, p.nome]));
  // Função no replace: um "$" no nome não pode ser lido como padrão de substituição.
  return lista.map((item) => (item.pessoaId ? { ...item, texto: item.texto.replace(MARCA_PESSOA, () => nomes.get(item.pessoaId!) ?? PESSOA_REMOVIDA) } : item));
}
