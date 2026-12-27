import { ErroDeUso } from "@/application/erros";
import { interesseEsquema } from "@/application/esquemas";
import { validar } from "@/application/esquemas/validar";
import type { RepositorioVitrine } from "@/application/portas";
import { calcularCompatibilidade } from "@/domain/compatibilidade";
import { estaAberta } from "@/domain/rotulos";
import { VERSAO_PRIVACIDADE } from "@/domain/privacidade";
import { normalizar } from "@/domain/texto";
import { animalSemGestao, estaNaVitrine, organizacaoPublica, podeVer } from "@/domain/visibilidade";
import { criarDadosIniciais } from "./dados-iniciais";
import type { Nucleo } from "./nucleo";
import { MARCA_PESSOA } from "@/domain/pessoas";

export function criarVitrine(nucleo: Nucleo): RepositorioVitrine {
  return {
    vitrine: async () => nucleo.ler().animais.filter(estaNaVitrine).map(animalSemGestao),
    organizacoes: async () => nucleo.ler().organizacoes.map(organizacaoPublica),
    async animalPublico(id) {
      const achado = nucleo.ler().animais.find((a) => a.id === id && podeVer(a, null));
      return achado && animalSemGestao(achado);
    },
    async enviarInteresse(animalId, dados) {
      const { nome, email, telefone, mensagem, perfil, outrosAnimais } = validar(interesseEsquema, dados);
      return nucleo.alterar((r) => {
        const animal = r.animais.find((a) => a.id === animalId);
        if (!animal || !estaNaVitrine(animal)) throw new ErroDeUso("Este animal não está mais disponível para adoção.");
        const repetida = r.solicitacoes.some((s) => s.animalId === animalId && estaAberta(s.etapa) && normalizar(s.email) === normalizar(email));
        if (repetida) throw new ErroDeUso(`Você já enviou interesse por ${animal.nome}. A organização vai responder pelo contato informado.`);
        const id = nucleo.novoId("s");
        const agora = nucleo.agora();
        r.solicitacoes.push({
          nome, email, telefone, mensagem, perfil, outrosAnimais, id, animalId, orgId: animal.orgId, etapa: "nova", criadaEm: agora,
          motivo: "", anotacoes: "", privacidade: { versao: VERSAO_PRIVACIDADE, em: agora }, encerradaEm: null,
        });
        const cidade = r.organizacoes.find((o) => o.id === animal.orgId)!.cidade;
        const { nota } = calcularCompatibilidade(perfil, animal, cidade);
        nucleo.notificar(r, animal.orgId, "interesse", `${MARCA_PESSOA} quer adotar ${animal.nome}`, `/painel/interessados/${id}`, `Compatibilidade de ${nota}%`, id);
        return id;
      });
    },
    favoritos: async () => nucleo.ler().favoritos,
    async alternarFavorito(animalId) {
      return nucleo.alterar((r) => {
        const marcado = r.favoritos.includes(animalId);
        r.favoritos = marcado ? r.favoritos.filter((f) => f !== animalId) : [...r.favoritos, animalId];
        return !marcado;
      });
    },
    // Na demonstração, tudo o que o visitante fez está neste navegador: volta aos dados iniciais.
    async esquecerNavegador() {
      nucleo.substituir({ ...criarDadosIniciais(nucleo.agora()), sessao: null });
    },
  };
}
