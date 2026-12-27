// Traz estados salvos por versões anteriores para o formato atual e apaga o que passou do prazo de guarda.
import { guardaVencida } from "@/domain/privacidade";
import type { DadosDaRede, Movimentacao, Notificacao, Solicitacao } from "@/domain/tipos";
import { MARCA_PESSOA } from "@/domain/pessoas";

export const PREFIXO_INTERESSADO = "/painel/interessados/";
const TIPOS_COM_PESSOA = ["adocao", "devolucao", "lar"];

// Sem registro de que a pessoa aceitou, vale o mais restrito. O prazo de guarda começa a contar agora.
function completarSolicitacao(s: Solicitacao, agora: number): Solicitacao {
  return { ...s, outrosAnimais: s.outrosAnimais ?? false, privacidade: s.privacidade ?? null, encerradaEm: s.encerradaEm ?? (s.etapa === "encerrada" ? agora : null) };
}

function tirarNomeDaMovimentacao(m: Movimentacao, dados: DadosDaRede): Movimentacao {
  if (m.pessoaId || !TIPOS_COM_PESSOA.includes(m.tipo)) return m;
  const citaveis = m.tipo === "lar" ? dados.lares.filter((l) => l.orgId === m.orgId) : dados.solicitacoes.filter((s) => s.animalId === m.animalId);
  const pessoa = citaveis.find((p) => m.texto.endsWith(` ${p.nome}`));
  return pessoa ? { ...m, texto: m.texto.slice(0, -pessoa.nome.length) + MARCA_PESSOA, pessoaId: pessoa.id } : m;
}

function tirarNomeDaNotificacao(n: Notificacao, dados: DadosDaRede): Notificacao {
  if (n.pessoaId || !n.link.startsWith(PREFIXO_INTERESSADO)) return n;
  const pessoa = dados.solicitacoes.find((s) => s.id === n.link.slice(PREFIXO_INTERESSADO.length));
  return pessoa && n.texto.startsWith(pessoa.nome) ? { ...n, texto: MARCA_PESSOA + n.texto.slice(pessoa.nome.length), pessoaId: pessoa.id } : n;
}

/** Tira a solicitação e os avisos sobre ela. */
export function apagarSolicitacao(r: DadosDaRede, id: string) {
  r.solicitacoes = r.solicitacoes.filter((s) => s.id !== id);
  r.notificacoes = r.notificacoes.filter((n) => n.link !== PREFIXO_INTERESSADO + id);
}

export function atualizarDados(salvos: DadosDaRede, agora: number): DadosDaRede {
  const dados: DadosDaRede = {
    ...salvos,
    solicitacoes: salvos.solicitacoes.map((s) => completarSolicitacao(s, agora)),
    movimentacoes: salvos.movimentacoes.map((m) => tirarNomeDaMovimentacao(m, salvos)),
    notificacoes: salvos.notificacoes.map((n) => tirarNomeDaNotificacao(n, salvos)),
  };
  dados.solicitacoes.filter((s) => guardaVencida(s, dados.adocoes, agora)).forEach((s) => apagarSolicitacao(dados, s.id));
  return dados;
}
