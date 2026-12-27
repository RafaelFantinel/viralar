import { ErroDeUso, ErroSemSessao } from "@/application/erros";
import { ajustesEsquema, emailEsquema, organizacaoEsquema, senhaEsquema } from "@/application/esquemas";
import { validar } from "@/application/esquemas/validar";
import type { RepositorioSessao } from "@/application/portas";
import type { Organizacao } from "@/domain/tipos";
import { organizacaoDaLinha } from "./conversao";
import { exigirSessao, type Contexto } from "./contexto";
import { chamar, resultado, traduzirErro } from "./erros";

const SO_NA_DEMONSTRACAO = "Disponível só na demonstração.";

const limparEmail = (email: string) => email.trim().toLowerCase();

export function criarSessaoSupabase(ctx: Contexto): RepositorioSessao {
  const { cliente } = ctx;
  const falhou = (erro: unknown) => { if (erro) throw traduzirErro(erro); };

  async function orgAtual(): Promise<Organizacao | null> {
    const { data } = await cliente.auth.getSession();
    if (!data.session) return null;
    try {
      const linha = resultado(await cliente.from("organizacoes").select("*, organizacoes_contato(*)").maybeSingle());
      return linha ? organizacaoDaLinha(linha) : null;
    } catch (erro) {
      // Sessão guardada, mas recusada pelo servidor (encerrada em outro lugar): para o painel, é o mesmo que não ter.
      if (erro instanceof ErroSemSessao) return null;
      throw erro;
    }
  }

  return {
    modo: "real",
    contasDemo: async () => [],
    orgAtual,
    async entrar() { throw new ErroDeUso(SO_NA_DEMONSTRACAO); },
    async entrarComEmail(email, senha) {
      falhou((await cliente.auth.signInWithPassword({ email: limparEmail(email), password: senha })).error);
    },
    async sair() {
      falhou((await cliente.auth.signOut({ scope: "local" })).error);
    },
    // Um e-mail já usado recebe a mesma resposta de um cadastro novo.
    async cadastrarOrganizacao({ senha, ...dados }) {
      const campos = validar(organizacaoEsquema, dados);
      const senhaValida = validar(senhaEsquema, senha);
      const { email, nivelPadrao, ...resto } = campos;
      const { data, error } = await cliente.auth.signUp({
        email: limparEmail(email), password: senhaValida,
        options: { data: { ...resto, nivel_padrao: nivelPadrao }, emailRedirectTo: `${ctx.enderecoDoSite}/painel` },
      });
      // Esta versão do Auth avisa que o e-mail já existe; a tela responde igual a um cadastro novo e nada é enviado.
      if (error?.code === "user_already_exists") return { confirmarEmail: true };
      falhou(error);
      return { confirmarEmail: !data.session };
    },
    async reenviarConfirmacao(email) {
      const valido = validar(emailEsquema, { email }).email;
      falhou((await cliente.auth.resend({ type: "signup", email: limparEmail(valido), options: { emailRedirectTo: `${ctx.enderecoDoSite}/painel` } })).error);
    },
    async recuperarSenha(email) {
      const valido = validar(emailEsquema, { email }).email;
      falhou((await cliente.auth.resetPasswordForEmail(limparEmail(valido), { redirectTo: `${ctx.enderecoDoSite}/entrar/nova-senha` })).error);
    },
    async redefinirSenha(senha) {
      await exigirSessao(ctx);
      falhou((await cliente.auth.updateUser({ password: validar(senhaEsquema, senha) })).error);
    },
    async salvarOrganizacao(dados) {
      const { nivelPadrao, ...campos } = validar(ajustesEsquema, dados);
      await exigirSessao(ctx);
      await chamar(cliente, "salvar_organizacao", { campos: { ...campos, nivel_padrao: nivelPadrao } });
    },
    async recomecar() { throw new ErroDeUso(SO_NA_DEMONSTRACAO); },
  };
}
