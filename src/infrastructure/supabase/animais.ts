import { animalEsquema, animalNovoEsquema, larEsquema } from "@/application/esquemas";
import { validar } from "@/application/esquemas/validar";
import type { RepositorioAnimais } from "@/application/portas";
import { animalDaLinha, camposAnimalParaLinha, camposLarParaLinha, movimentacaoDaLinha, organizacaoPublicaDaLinha } from "./conversao";
import { exigirSessao, type Contexto } from "./contexto";
import { chamar, resultado } from "./erros";
import { comFotosAssinadas, conferirFotos, gravarComFotos, vitrineMudou } from "./fotos";
import { lerProprios, meusLares, pessoasCitaveis } from "./leituras";
import { preencherNomes } from "@/domain/pessoas";

type Linhas = Record<string, unknown>[];

export function criarAnimaisSupabase(ctx: Contexto): RepositorioAnimais {
  const { cliente } = ctx;
  const escrever = async (funcao: string, argumentos: Record<string, unknown>) => { await exigirSessao(ctx); await chamar(cliente, funcao, argumentos); };

  // Toda mudança que põe ou tira um animal da vitrine precisa publicar ou recolher as fotos dele.
  const escreverVisibilidade = async (funcao: string, argumentos: Record<string, unknown>) => { await escrever(funcao, argumentos); await vitrineMudou(ctx); };
  const fotosGravadas = async (id: string): Promise<string[]> =>
    resultado<{ fotos: string[] } | null>(await cliente.from("animais").select("fotos").eq("id", id).maybeSingle())?.fotos ?? [];
  // Uma vez por carga do app, para refazer o que uma aba fechada no meio deixou pendente.
  let conferidas: Promise<void> | undefined;

  return {
    async meusAnimais() {
      const animais = await lerProprios(ctx, "animais", "cadastrado_em", animalDaLinha);
      await (conferidas ??= conferirFotos(ctx));
      return comFotosAssinadas(ctx, animais);
    },
    async animalNoPainel(id) {
      await exigirSessao(ctx);
      const proprio = resultado(await cliente.from("animais").select("*").eq("id", id).maybeSingle());
      if (proprio) return { tipo: "proprio", animal: (await comFotosAssinadas(ctx, [animalDaLinha(proprio)]))[0] };
      const [parceiro] = await chamar<Linhas>(cliente, "animal_de_parceiro", { p_id: id });
      if (!parceiro) return undefined;
      const org = (await chamar<Linhas>(cliente, "organizacoes_publicas")).find((o) => o.id === parceiro.org_id);
      return org ? { tipo: "parceiro", animal: (await comFotosAssinadas(ctx, [animalDaLinha(parceiro)]))[0], org: organizacaoPublicaDaLinha(org) } : undefined;
    },
    async salvarAnimal(dados) {
      const campos = validar(animalNovoEsquema, dados);
      await exigirSessao(ctx);
      const id = await gravarComFotos(ctx, campos.fotos, (fotos) =>
        chamar<string>(cliente, "salvar_animal", { campos: camposAnimalParaLinha({ ...campos, fotos }) }));
      await vitrineMudou(ctx);
      return id;
    },
    async editarAnimal(id, dados) {
      const campos = validar(animalEsquema, dados);
      await exigirSessao(ctx);
      const antes = await fotosGravadas(id);
      const depois = await gravarComFotos(ctx, campos.fotos, async (fotos) => {
        await chamar(cliente, "editar_animal", { p_id: id, campos: camposAnimalParaLinha({ ...campos, fotos }) });
        return fotos;
      });
      await vitrineMudou(ctx, antes.filter((foto) => !depois.includes(foto)));
    },
    mudarStatus: (id, status) => escreverVisibilidade("mudar_status", { p_id: id, p_status: status }),
    mudarNivel: (id, nivel) => escreverVisibilidade("mudar_nivel", { p_id: id, p_nivel: nivel }),
    moverParaLar: (id, larId) => escrever("mover_para_lar", { p_id: id, p_lar_id: larId }),
    async excluirAnimal(id) {
      await exigirSessao(ctx);
      const fotos = await fotosGravadas(id);
      await chamar(cliente, "excluir_animal", { p_id: id });
      await vitrineMudou(ctx, fotos);
    },
    meusLares: () => meusLares(ctx),
    salvarLar: (dados, id) => escrever("salvar_lar", { campos: camposLarParaLinha(validar(larEsquema, dados)), p_id: id ?? null }),
    excluirLar: (id) => escrever("excluir_lar", { p_id: id }),
    async minhasMovimentacoes() {
      const [movimentacoes, citaveis] = await Promise.all([lerProprios(ctx, "movimentacoes", "data", movimentacaoDaLinha), pessoasCitaveis(ctx)]);
      return preencherNomes(movimentacoes, citaveis);
    },
  };
}
