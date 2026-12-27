import { ErroDeUso, MENSAGEM_NAO_ENTROU } from "@/application/erros";
import { ajustesEsquema, exclusaoEsquema, organizacaoEsquema } from "@/application/esquemas";
import { validar } from "@/application/esquemas/validar";
import type { RepositorioSessao } from "@/application/portas";
import { normalizar } from "@/domain/texto";
import type { Nucleo } from "./nucleo";

// Cores de organizações novas. Não passaram pela validação de daltonismo (ver DESIGN.md).
const CORES_NOVAS_ORGS = ["#7b3fa0", "#c2387f", "#5b6b8c"];
const ORGS_INICIAIS = 3;

const buscarOrg = (nucleo: Nucleo, id: string | null) => nucleo.ler().organizacoes.find((o) => o.id === id);

/** Troca de conta sem senha, só para os testes; o contrato entra com e-mail e senha. */
export async function entrarComo(nucleo: Nucleo, orgId: string) {
  if (!buscarOrg(nucleo, orgId)) throw new ErroDeUso("Conta não encontrada.");
  nucleo.alterar((r) => { r.sessao = orgId; });
}

export function criarSessao(nucleo: Nucleo): RepositorioSessao {
  return {
    orgAtual: async () => buscarOrg(nucleo, nucleo.ler().sessao) ?? null,
    // O dublê não confere a senha nem envia e-mail: isso é testado contra o Supabase local.
    async entrarComEmail(email) {
      const org = nucleo.ler().organizacoes.find((o) => normalizar(o.email) === normalizar(email));
      // Não diz se o e-mail existe: isso revelaria quem tem conta.
      if (!org) throw new ErroDeUso(MENSAGEM_NAO_ENTROU);
      await entrarComo(nucleo, org.id);
    },
    sair: async () => nucleo.alterar((r) => { r.sessao = null; }),
    async cadastrarOrganizacao(dados) {
      const campos = validar(organizacaoEsquema, dados);
      if (nucleo.ler().organizacoes.some((o) => normalizar(o.email) === normalizar(campos.email))) {
        throw new ErroDeUso("Já existe uma conta com este e-mail. Entre com ela ou use outro endereço.");
      }
      nucleo.alterar((r) => {
        const id = nucleo.novoId("o");
        const indice = Math.max(0, r.organizacoes.length - ORGS_INICIAIS) % CORES_NOVAS_ORGS.length;
        r.organizacoes.push({ id, cor: CORES_NOVAS_ORGS[indice], sobre: "", canais: { painel: true, email: true, whatsapp: false }, ...campos });
        r.sessao = id;
      });
      return { confirmarEmail: false };
    },
    reenviarConfirmacao: async () => {},
    recuperarSenha: async () => {},
    redefinirSenha: async () => {},
    async salvarOrganizacao(dados) {
      const campos = validar(ajustesEsquema, dados);
      const orgId = nucleo.orgLogada();
      nucleo.alterar((r) => { Object.assign(r.organizacoes.find((o) => o.id === orgId)!, campos); });
    },
    async excluirConta(senha) {
      validar(exclusaoEsquema, { senha });
      const orgId = nucleo.orgLogada();
      const { nome } = buscarOrg(nucleo, orgId)!;
      nucleo.alterar((r) => {
        const deOutras = <T extends { orgId: string }>(lista: T[]) => lista.filter((i) => i.orgId !== orgId);
        r.organizacoes = r.organizacoes.filter((o) => o.id !== orgId);
        r.animais = deOutras(r.animais);
        r.lares = deOutras(r.lares);
        r.solicitacoes = deOutras(r.solicitacoes);
        r.movimentacoes = deOutras(r.movimentacoes);
        r.adocoes = deOutras(r.adocoes);
        // Os avisos da rede citam o nome de quem os gerou.
        r.notificacoes = deOutras(r.notificacoes).filter((n) => !(n.tipo === "rede" && n.texto.startsWith(`${nome} `)));
        delete r.historicoAdocoes[orgId];
        r.sessao = null;
      });
    },
  };
}
