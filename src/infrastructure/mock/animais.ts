import { ErroDeUso } from "@/application/erros";
import { animalEsquema, animalNovoEsquema, larEsquema } from "@/application/esquemas";
import { validar } from "@/application/esquemas/validar";
import type { RepositorioAnimais } from "@/application/portas";
import { motivoParaNaoReceber } from "@/domain/lares";
import { NIVEIS, STATUS } from "@/domain/rotulos";
import type { Animal, DadosDaRede } from "@/domain/tipos";
import { animalSemGestao, organizacaoPublica, podeVer } from "@/domain/visibilidade";
import { PREFIXO_INTERESSADO } from "./atualizacao";
import type { Nucleo } from "./nucleo";
import { MARCA_PESSOA, preencherNomes } from "@/domain/pessoas";

const LINK_ANIMAL = (id: string) => `/painel/animais/${id}`;

// Remove o animal e tudo o que aponta para ele, inclusive notificações de solicitações apagadas.
function apagarAnimal(r: DadosDaRede, id: string) {
  r.solicitacoes = r.solicitacoes.filter((s) => s.animalId !== id);
  r.movimentacoes = r.movimentacoes.filter((m) => m.animalId !== id);
  r.adocoes = r.adocoes.filter((a) => a.animalId !== id);
  r.animais = r.animais.filter((a) => a.id !== id);
  const solicitacoes = new Set(r.solicitacoes.map((s) => s.id));
  r.notificacoes = r.notificacoes.filter((n) =>
    n.link !== LINK_ANIMAL(id) && (!n.link.startsWith(PREFIXO_INTERESSADO) || solicitacoes.has(n.link.slice(PREFIXO_INTERESSADO.length))));
}

export function criarAnimais(nucleo: Nucleo): RepositorioAnimais {
  const animal = (r: DadosDaRede, id: string) => nucleo.buscarProprio(r, "animais", id) as Animal;

  return {
    meusAnimais: async () => nucleo.proprios("animais"),
    async animalNoPainel(id) {
      const orgId = nucleo.orgLogada();
      const achado = nucleo.ler().animais.find((a) => a.id === id);
      if (!achado || !podeVer(achado, orgId)) return undefined;
      if (achado.orgId === orgId) return { tipo: "proprio", animal: achado };
      return { tipo: "parceiro", animal: animalSemGestao(achado), org: organizacaoPublica(nucleo.ler().organizacoes.find((o) => o.id === achado.orgId)!) };
    },
    async salvarAnimal(dados) {
      const campos = validar(animalNovoEsquema, dados);
      const orgId = nucleo.orgLogada();
      return nucleo.alterar((r) => {
        const novo: Animal = { ...campos, id: nucleo.novoId("a"), orgId, larId: null, cadastradoEm: nucleo.agora() };
        r.animais.push(novo);
        nucleo.movimentar(r, novo, "entrada", `${novo.nome} entrou no cadastro`);
        return novo.id;
      });
    },
    async editarAnimal(id, dados) {
      const campos = validar(animalEsquema, dados);
      nucleo.alterar((r) => {
        const atual = Object.assign(animal(r, id), campos);
        nucleo.movimentar(r, atual, "edicao", "Cadastro atualizado");
      });
    },
    async mudarStatus(id, status) {
      nucleo.alterar((r) => {
        const atual = animal(r, id);
        if ((status as string) === "adotado" || atual.status === "adotado") throw new ErroDeUso("Use o registro de adoção ou de devolução para isso.");
        nucleo.movimentar(r, atual, "status", `Status mudou de ${STATUS[atual.status]} para ${STATUS[status]}`);
        atual.status = status;
      });
    },
    async mudarNivel(id, nivel) {
      nucleo.alterar((r) => {
        const atual = animal(r, id);
        atual.nivel = nivel;
        nucleo.movimentar(r, atual, "compartilhamento", `Compartilhamento definido como ${NIVEIS[nivel].rotulo}`);
      });
    },
    async moverParaLar(id, larId) {
      nucleo.alterar((r) => {
        const atual = animal(r, id);
        const lar = larId ? nucleo.buscarProprio(r, "lares", larId) : null;
        const impedimento = lar && motivoParaNaoReceber(lar, atual, r.animais);
        if (lar && impedimento) throw new ErroDeUso(`${lar.nome} não pode receber ${atual.nome}: ${impedimento.toLowerCase()}.`);
        atual.larId = larId || null;
        nucleo.movimentar(r, atual, "lar", lar ? `Foi para o lar de ${MARCA_PESSOA}` : "Voltou para a sede", lar?.id);
      });
    },
    async excluirAnimal(id) {
      nucleo.alterar((r) => {
        animal(r, id);
        apagarAnimal(r, id);
      });
    },
    meusLares: async () => nucleo.proprios("lares"),
    async salvarLar(dados, id) {
      const campos = validar(larEsquema, dados);
      const orgId = nucleo.orgLogada();
      nucleo.alterar((r) => {
        if (id) Object.assign(nucleo.buscarProprio(r, "lares", id), campos);
        else r.lares.push({ ...campos, id: nucleo.novoId("l"), orgId });
      });
    },
    async excluirLar(id) {
      nucleo.alterar((r) => {
        const lar = nucleo.buscarProprio(r, "lares", id);
        r.animais.filter((a) => a.larId === lar.id).forEach((a) => {
          a.larId = null;
          nucleo.movimentar(r, a, "lar", "Voltou para a sede");
        });
        r.lares = r.lares.filter((l) => l.id !== lar.id);
      });
    },
    minhasMovimentacoes: async () => preencherNomes(nucleo.proprios("movimentacoes"), nucleo.ler()),
  };
}
