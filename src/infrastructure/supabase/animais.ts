import { animalEsquema, animalNovoEsquema, larEsquema } from "@/application/esquemas";
import { validar } from "@/application/esquemas/validar";
import type { RepositorioAnimais } from "@/application/portas";
import { animalDaLinha, camposAnimalParaLinha, camposLarParaLinha, movimentacaoDaLinha, organizacaoPublicaDaLinha } from "./conversao";
import { exigirSessao, type Contexto } from "./contexto";
import { chamar, resultado } from "./erros";
import { lerProprios, meusLares, pessoasCitaveis } from "./leituras";
import { preencherNomes } from "@/domain/pessoas";

type Linhas = Record<string, unknown>[];

export function criarAnimaisSupabase(ctx: Contexto): RepositorioAnimais {
  const { cliente } = ctx;
  const escrever = async (funcao: string, argumentos: Record<string, unknown>) => { await exigirSessao(ctx); await chamar(cliente, funcao, argumentos); };

  return {
    meusAnimais: () => lerProprios(ctx, "animais", "cadastrado_em", animalDaLinha),
    async animalNoPainel(id) {
      await exigirSessao(ctx);
      const proprio = resultado(await cliente.from("animais").select("*").eq("id", id).maybeSingle());
      if (proprio) return { tipo: "proprio", animal: animalDaLinha(proprio) };
      const [parceiro] = await chamar<Linhas>(cliente, "animal_de_parceiro", { p_id: id });
      if (!parceiro) return undefined;
      const org = (await chamar<Linhas>(cliente, "organizacoes_publicas")).find((o) => o.id === parceiro.org_id);
      return org ? { tipo: "parceiro", animal: animalDaLinha(parceiro), org: organizacaoPublicaDaLinha(org) } : undefined;
    },
    async salvarAnimal(dados) {
      const campos = validar(animalNovoEsquema, dados);
      await exigirSessao(ctx);
      return chamar<string>(cliente, "salvar_animal", { campos: camposAnimalParaLinha(campos) });
    },
    editarAnimal: (id, dados) => escrever("editar_animal", { p_id: id, campos: camposAnimalParaLinha(validar(animalEsquema, dados)) }),
    mudarStatus: (id, status) => escrever("mudar_status", { p_id: id, p_status: status }),
    mudarNivel: (id, nivel) => escrever("mudar_nivel", { p_id: id, p_nivel: nivel }),
    moverParaLar: (id, larId) => escrever("mover_para_lar", { p_id: id, p_lar_id: larId }),
    excluirAnimal: (id) => escrever("excluir_animal", { p_id: id }),
    meusLares: () => meusLares(ctx),
    salvarLar: (dados, id) => escrever("salvar_lar", { campos: camposLarParaLinha(validar(larEsquema, dados)), p_id: id ?? null }),
    excluirLar: (id) => escrever("excluir_lar", { p_id: id }),
    async minhasMovimentacoes() {
      const [movimentacoes, citaveis] = await Promise.all([lerProprios(ctx, "movimentacoes", "data", movimentacaoDaLinha), pessoasCitaveis(ctx)]);
      return preencherNomes(movimentacoes, citaveis);
    },
  };
}
