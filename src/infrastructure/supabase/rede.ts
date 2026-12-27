import { ajudaEsquema } from "@/application/esquemas";
import { validar } from "@/application/esquemas/validar";
import type { RepositorioRede } from "@/application/portas";
import { contarFunil, montarIndicadores } from "@/domain/indicadores";
import { preencherNomes } from "@/domain/pessoas";
import { animalDaLinha, notificacaoDaLinha } from "./conversao";
import { exigirSessao, type Contexto } from "./contexto";
import { chamar } from "./erros";
import { comFotosAssinadas } from "./fotos";
import { agregadosDoBanco, type IndicadoresDoBanco } from "./indicadores";
import { lerProprios, minhasSolicitacoes, pessoasCitaveis } from "./leituras";

export function criarRedeSupabase(ctx: Contexto): RepositorioRede {
  const { cliente } = ctx;
  const escrever = async (funcao: string, argumentos?: Record<string, unknown>) => { await exigirSessao(ctx); await chamar(cliente, funcao, argumentos); };

  return {
    async animaisDaRede() {
      await exigirSessao(ctx);
      return comFotosAssinadas(ctx, (await chamar<Record<string, unknown>[]>(cliente, "animais_da_rede")).map(animalDaLinha));
    },
    async oferecerAjuda(animalId, tipoEscolhido, texto) {
      const { tipo, mensagem } = validar(ajudaEsquema, { tipo: tipoEscolhido, mensagem: texto });
      await escrever("oferecer_ajuda", { p_animal_id: animalId, p_tipo: tipo, p_mensagem: mensagem });
    },
    async minhasNotificacoes() {
      const [notificacoes, citaveis] = await Promise.all([lerProprios(ctx, "notificacoes", "data", notificacaoDaLinha), pessoasCitaveis(ctx)]);
      return preencherNomes(notificacoes, citaveis);
    },
    lerNotificacao: (id) => escrever("ler_notificacao", { p_id: id }),
    lerTodas: () => escrever("ler_todas"),
    async indicadores() {
      await exigirSessao(ctx);
      return montarIndicadores(agregadosDoBanco(await chamar<IndicadoresDoBanco>(cliente, "indicadores_rede")));
    },
    meuFunil: async () => contarFunil(await minhasSolicitacoes(ctx)),
  };
}
