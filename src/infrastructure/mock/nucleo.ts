// Estado da demonstração: persiste no armazenamento do navegador e aplica o isolamento entre organizações.
// Na versão real, este papel é do backend (autenticação e regras de acesso por linha).
import { ErroDeUso } from "@/application/erros";
import type { Armazenamento } from "@/application/portas";
import type { Animal, DadosDaRede, TipoMovimentacao, TipoNotificacao } from "@/domain/tipos";
import { atualizarDados } from "./atualizacao";
import { criarDadosIniciais } from "./dados-iniciais";

export const CHAVE_ARMAZENAMENTO = "viralar:v2";

type ColecaoDaOrg = "animais" | "lares" | "solicitacoes" | "movimentacoes" | "notificacoes" | "adocoes";

export interface Nucleo {
  ler(): DadosDaRede;
  /** Aplica a operação numa cópia e só troca o estado depois de gravar com sucesso. */
  alterar<T>(operacao: (rascunho: DadosDaRede) => T): T;
  substituir(dados: DadosDaRede): void;
  agora(): number;
  novoId(prefixo: string): string;
  orgLogada(): string;
  buscarProprio<C extends ColecaoDaOrg>(rascunho: DadosDaRede, colecao: C, id: string): DadosDaRede[C][number];
  proprios<C extends ColecaoDaOrg>(colecao: C): DadosDaRede[C];
  movimentar(rascunho: DadosDaRede, animal: Animal, tipo: TipoMovimentacao, texto: string, pessoaId?: string): void;
  notificar(rascunho: DadosDaRede, orgId: string, tipo: TipoNotificacao, texto: string, link: string, detalhe?: string, pessoaId?: string): void;
}

// O que venceu ou mudou de formato precisa sair também do armazenamento, não só da memória.
function regravarSeMudou(armazenamento: Armazenamento, salvo: string, dados: DadosDaRede) {
  const atual = JSON.stringify(dados);
  if (atual === salvo) return;
  try {
    armazenamento.setItem(CHAVE_ARMAZENAMENTO, atual);
  } catch (erro) {
    console.warn("Não foi possível regravar os dados atualizados.", erro);
  }
}

function carregar(armazenamento: Armazenamento, agora: number): DadosDaRede {
  try {
    const salvo = armazenamento.getItem(CHAVE_ARMAZENAMENTO);
    if (salvo) {
      const dados = atualizarDados(JSON.parse(salvo) as DadosDaRede, agora);
      regravarSeMudou(armazenamento, salvo, dados);
      return dados;
    }
  } catch (erro) {
    console.warn("Estado salvo ilegível; recriando a demonstração.", erro);
  }
  return criarDadosIniciais(agora);
}

export function criarNucleo(armazenamento: Armazenamento, relogio: () => number = Date.now): Nucleo {
  let dados = carregar(armazenamento, relogio());

  function gravar(novosDados: DadosDaRede) {
    try {
      armazenamento.setItem(CHAVE_ARMAZENAMENTO, JSON.stringify(novosDados));
    } catch (erro) {
      console.error("Falha ao gravar", erro);
      throw new ErroDeUso("Não há espaço para salvar neste navegador. Remova alguma foto e tente de novo.");
    }
    dados = novosDados;
  }

  function orgLogada() {
    if (!dados.sessao) throw new ErroDeUso("Entre na sua conta para continuar.");
    return dados.sessao;
  }

  const nucleo: Nucleo = {
    ler: () => dados,
    alterar(operacao) {
      const rascunho = structuredClone(dados);
      const resultado = operacao(rascunho);
      gravar(rascunho);
      return resultado;
    },
    substituir: gravar,
    agora: relogio,
    novoId: (prefixo) => `${prefixo}${relogio().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    orgLogada,
    buscarProprio(rascunho, colecao, id) {
      const orgId = orgLogada();
      const item = (rascunho[colecao] as { id: string; orgId: string }[]).find((i) => i.id === id && i.orgId === orgId);
      if (!item) throw new ErroDeUso("Este registro não existe no seu ambiente.");
      return item as DadosDaRede[typeof colecao][number];
    },
    proprios(colecao) {
      const orgId = orgLogada();
      return (dados[colecao] as { orgId: string }[]).filter((i) => i.orgId === orgId) as DadosDaRede[typeof colecao];
    },
    movimentar(rascunho, animal, tipo, texto, pessoaId) {
      rascunho.movimentacoes.push({ id: nucleo.novoId("m"), orgId: animal.orgId, animalId: animal.id, tipo, texto, data: relogio(), pessoaId });
    },
    notificar(rascunho, orgId, tipo, texto, link, detalhe = "", pessoaId) {
      rascunho.notificacoes.push({ id: nucleo.novoId("n"), orgId, tipo, texto, detalhe, link, data: relogio(), lida: false, pessoaId });
    },
  };
  return nucleo;
}
