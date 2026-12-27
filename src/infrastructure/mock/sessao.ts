import { ErroDeUso, MENSAGEM_NAO_ENTROU } from "@/application/erros";
import { ajustesEsquema, organizacaoEsquema } from "@/application/esquemas";
import { validar } from "@/application/esquemas/validar";
import type { RepositorioSessao } from "@/application/portas";
import { normalizar } from "@/domain/texto";
import { organizacaoPublica } from "@/domain/visibilidade";
import { criarDadosIniciais } from "./dados-iniciais";
import type { Nucleo } from "./nucleo";

// Cores de organizações novas. Não passaram pela validação de daltonismo (ver DESIGN.md).
const CORES_NOVAS_ORGS = ["#7b3fa0", "#c2387f", "#5b6b8c"];
const ORGS_INICIAIS = 3;

export function criarSessao(nucleo: Nucleo): RepositorioSessao {
  const buscarOrg = (id: string | null) => nucleo.ler().organizacoes.find((o) => o.id === id);

  async function entrar(orgId: string) {
    if (!buscarOrg(orgId)) throw new ErroDeUso("Conta não encontrada.");
    nucleo.alterar((r) => { r.sessao = orgId; });
  }

  return {
    modo: "demonstracao",
    contasDemo: async () => nucleo.ler().organizacoes.map(organizacaoPublica),
    orgAtual: async () => buscarOrg(nucleo.ler().sessao) ?? null,
    entrar,
    // Na demonstração a senha não é conferida, e nenhum e-mail é enviado.
    async entrarComEmail(email) {
      const org = nucleo.ler().organizacoes.find((o) => normalizar(o.email) === normalizar(email));
      // Não diz se o e-mail existe: isso revelaria quem tem conta.
      if (!org) throw new ErroDeUso(MENSAGEM_NAO_ENTROU);
      await entrar(org.id);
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
    async recomecar() {
      nucleo.substituir({ ...criarDadosIniciais(nucleo.agora()), sessao: null });
    },
  };
}
