import { ErroSemSessao } from "@/application/erros";
import { ajustesEsquema, emailEsquema, exclusaoEsquema, organizacaoEsquema, senhaEsquema } from "@/application/esquemas";
import { validar } from "@/application/esquemas/validar";
import type { RepositorioSessao } from "@/application/portas";
import type { Organizacao } from "@/domain/tipos";
import { organizacaoDaLinha } from "./conversao";
import { exigirSessao, renovarPaginasPublicas, type Contexto } from "./contexto";
import { chamar, chamarFuncao, resultado, traduzirErro } from "./erros";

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
    orgAtual,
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
      await renovarPaginasPublicas(ctx);
    },
    async excluirConta(digitada) {
      const { senha } = validar(exclusaoEsquema, { senha: digitada });
      await exigirSessao(ctx);
      await chamarFuncao(cliente, "excluir-conta", { senha });
      await renovarPaginasPublicas(ctx);
      // A conta já não existe: aqui só sai a sessão guardada neste navegador, e uma recusa do servidor não muda isso.
      await cliente.auth.signOut({ scope: "local" });
    },
  };
}
