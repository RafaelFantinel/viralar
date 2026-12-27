import { ErroDeUso } from "@/application/erros";
import { anotacoesEsquema, encerramentoEsquema, registroAdocaoEsquema } from "@/application/esquemas";
import { validar } from "@/application/esquemas/validar";
import type { RepositorioSolicitacoes } from "@/application/portas";
import { estaAberta } from "@/domain/rotulos";
import type { Adocao, Animal, DadosDaRede, Solicitacao } from "@/domain/tipos";
import { apagarSolicitacao } from "./atualizacao";
import type { Nucleo } from "./nucleo";
import { MARCA_PESSOA, PESSOA_REMOVIDA } from "@/domain/pessoas";

const MOTIVO_OUTRA_ADOCAO = "Animal adotado por outra pessoa";

export function criarSolicitacoes(nucleo: Nucleo): RepositorioSolicitacoes {
  const solicitacao = (r: DadosDaRede, id: string) => nucleo.buscarProprio(r, "solicitacoes", id) as Solicitacao;
  const naoAdotada = (s: Solicitacao) => { if (s.etapa === "adotada") throw new ErroDeUso("Esta adoção já foi registrada."); };

  return {
    minhasSolicitacoes: async () => nucleo.proprios("solicitacoes"),
    async moverSolicitacao(id, etapa) {
      nucleo.alterar((r) => {
        const atual = solicitacao(r, id);
        if (!estaAberta(etapa)) throw new ErroDeUso("Registre a adoção ou encerre a solicitação para concluir.");
        naoAdotada(atual);
        const animal = r.animais.find((a) => a.id === atual.animalId)!;
        if (animal.status === "adotado") throw new ErroDeUso(`${animal.nome} já foi adotado.`);
        Object.assign(atual, { etapa, motivo: "", encerradaEm: null });
      });
    },
    async anotar(id, texto) {
      const { anotacoes } = validar(anotacoesEsquema, { anotacoes: texto });
      nucleo.alterar((r) => { solicitacao(r, id).anotacoes = anotacoes; });
    },
    async encerrar(id, escolhido) {
      const { motivo } = validar(encerramentoEsquema, { motivo: escolhido });
      nucleo.alterar((r) => {
        const atual = solicitacao(r, id);
        naoAdotada(atual);
        Object.assign(atual, { etapa: "encerrada", motivo, encerradaEm: nucleo.agora() });
      });
    },
    async registrarAdocao(id, registro) {
      const { data, observacoes } = validar(registroAdocaoEsquema(nucleo.agora()), registro);
      return nucleo.alterar((r) => {
        const atual = solicitacao(r, id);
        const animal = nucleo.buscarProprio(r, "animais", atual.animalId) as Animal;
        if (animal.status === "adotado") throw new ErroDeUso(`${animal.nome} já foi adotado.`);
        Object.assign(atual, { etapa: "adotada", encerradaEm: null });
        Object.assign(animal, { status: "adotado", larId: null });
        const outras = r.solicitacoes.filter((s) => s.animalId === animal.id && s.id !== id && estaAberta(s.etapa));
        outras.forEach((s) => Object.assign(s, { etapa: "encerrada", motivo: MOTIVO_OUTRA_ADOCAO, encerradaEm: nucleo.agora() }));
        r.adocoes.push({
          id: nucleo.novoId("ad"), orgId: animal.orgId, animalId: animal.id, solicitacaoId: id,
          adotante: atual.nome, cidade: atual.perfil.cidade, data, observacoes,
        });
        nucleo.movimentar(r, animal, "adocao", `Adoção registrada para ${MARCA_PESSOA}`, id);
        return { animal: structuredClone(animal), encerradas: outras.length };
      });
    },
    minhasAdocoes: async () => nucleo.proprios("adocoes"),
    async registrarDevolucao(adocaoId) {
      nucleo.alterar((r) => {
        const registro = nucleo.buscarProprio(r, "adocoes", adocaoId) as Adocao;
        const animal = nucleo.buscarProprio(r, "animais", registro.animalId) as Animal;
        registro.devolvidaEm = nucleo.agora();
        animal.status = "indisponivel";
        const pedido = r.solicitacoes.find((s) => s.id === registro.solicitacaoId);
        if (pedido) Object.assign(pedido, { etapa: "encerrada", motivo: "Animal devolvido", encerradaEm: nucleo.agora() });
        nucleo.movimentar(r, animal, "devolucao", `Devolvido por ${MARCA_PESSOA}`, registro.solicitacaoId);
      });
    },
    async retirarOutrosAnimais(id) {
      nucleo.alterar((r) => { solicitacao(r, id).outrosAnimais = false; });
    },
    async excluirSolicitacao(id) {
      nucleo.alterar((r) => {
        if (solicitacao(r, id).etapa === "adotada") throw new ErroDeUso("Esta pessoa tem uma adoção em vigor. Os dados fazem parte desse registro.");
        // Adoções devolvidas continuam na contagem, mas sem identificar a pessoa.
        r.adocoes.filter((a) => a.solicitacaoId === id).forEach((a) => Object.assign(a, { adotante: PESSOA_REMOVIDA, cidade: "", observacoes: "" }));
        apagarSolicitacao(r, id);
      });
    },
  };
}
