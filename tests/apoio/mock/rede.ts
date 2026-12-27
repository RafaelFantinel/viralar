import { ErroDeUso } from "@/application/erros";
import { ajudaEsquema } from "@/application/esquemas";
import { validar } from "@/application/esquemas/validar";
import type { RepositorioRede } from "@/application/portas";
import { contarFunil, indicadoresDaRede } from "@/domain/indicadores";
import type { Notificacao } from "@/domain/tipos";
import { animalSemGestao, podeVer } from "@/domain/visibilidade";
import type { Nucleo } from "./nucleo";
import { preencherNomes } from "@/domain/pessoas";

export function criarRede(nucleo: Nucleo): RepositorioRede {
  return {
    async animaisDaRede() {
      const orgId = nucleo.orgLogada();
      return nucleo.ler().animais.filter((a) => a.orgId !== orgId && podeVer(a, orgId)).map(animalSemGestao);
    },
    async oferecerAjuda(animalId, tipoEscolhido, texto) {
      const { tipo, mensagem } = validar(ajudaEsquema, { tipo: tipoEscolhido, mensagem: texto });
      const orgId = nucleo.orgLogada();
      const dados = nucleo.ler();
      const origem = dados.organizacoes.find((o) => o.id === orgId)!;
      const animal = dados.animais.find((a) => a.id === animalId && a.orgId !== orgId && podeVer(a, orgId));
      if (!animal) throw new ErroDeUso("Este animal não está mais compartilhado com a rede.");
      nucleo.alterar((r) => nucleo.notificar(r, animal.orgId, "rede", `${origem.nome} ${tipo} ${animal.nome}`, `/painel/animais/${animal.id}`, mensagem));
    },
    minhasNotificacoes: async () => preencherNomes(nucleo.proprios("notificacoes"), nucleo.ler()),
    async lerNotificacao(id) {
      nucleo.alterar((r) => { (nucleo.buscarProprio(r, "notificacoes", id) as Notificacao).lida = true; });
    },
    async lerTodas() {
      const orgId = nucleo.orgLogada();
      nucleo.alterar((r) => r.notificacoes.filter((n) => n.orgId === orgId).forEach((n) => { n.lida = true; }));
    },
    // Só números agregados saem daqui: nenhum dado de interessado cruza o limite da organização.
    indicadores: async () => indicadoresDaRede(nucleo.ler(), nucleo.agora()),
    meuFunil: async () => contarFunil(nucleo.proprios("solicitacoes")),
  };
}
