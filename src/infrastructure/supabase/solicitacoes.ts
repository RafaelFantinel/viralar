import { anotacoesEsquema, encerramentoEsquema, registroAdocaoEsquema } from "@/application/esquemas";
import { validar } from "@/application/esquemas/validar";
import type { RepositorioSolicitacoes } from "@/application/portas";
import type { Animal } from "@/domain/tipos";
import { adocaoDaLinha, animalDaLinha, paraIso } from "./conversao";
import { exigirSessao, type Contexto } from "./contexto";
import { chamar } from "./erros";
import { comFotosAssinadas, conferirFotos } from "./fotos";
import { lerProprios, minhasSolicitacoes } from "./leituras";

export function criarSolicitacoesSupabase(ctx: Contexto): RepositorioSolicitacoes {
  const { cliente } = ctx;
  const escrever = async (funcao: string, argumentos: Record<string, unknown>) => { await exigirSessao(ctx); await chamar(cliente, funcao, argumentos); };

  return {
    minhasSolicitacoes: () => minhasSolicitacoes(ctx),
    moverSolicitacao: (id, etapa) => escrever("mover_solicitacao", { p_id: id, p_etapa: etapa }),
    anotar: (id, texto) => escrever("anotar", { p_id: id, p_anotacoes: validar(anotacoesEsquema, { anotacoes: texto }).anotacoes }),
    encerrar: (id, motivo) => escrever("encerrar", { p_id: id, p_motivo: validar(encerramentoEsquema, { motivo }).motivo }),
    async registrarAdocao(id, registro) {
      // O banco confere de novo a data com o relógio dele.
      const { data, observacoes } = validar(registroAdocaoEsquema(Date.now()), registro);
      await exigirSessao(ctx);
      const feito = await chamar<{ animal: Record<string, unknown>; encerradas: number }>(cliente, "registrar_adocao", { p_id: id, p_data: paraIso(data), p_observacoes: observacoes });
      await conferirFotos(ctx);
      const [animal]: Animal[] = await comFotosAssinadas(ctx, [animalDaLinha(feito.animal)]);
      return { animal, encerradas: feito.encerradas };
    },
    minhasAdocoes: () => lerProprios(ctx, "adocoes", "data", adocaoDaLinha),
    async registrarDevolucao(adocaoId) {
      await escrever("registrar_devolucao", { p_adocao_id: adocaoId });
      await conferirFotos(ctx);
    },
    retirarOutrosAnimais: (id) => escrever("retirar_outros_animais", { p_id: id }),
    excluirSolicitacao: (id) => escrever("excluir_solicitacao", { p_id: id }),
  };
}
