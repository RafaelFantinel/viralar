/** Erro de regra de negócio: a mensagem é escrita para a pessoa e pode ir direto para a tela. */
export class ErroDeUso extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = "ErroDeUso";
  }
}

/** A senha confere, mas o e-mail ainda não foi confirmado: a tela oferece reenviar o link. */
export class ErroEmailNaoConfirmado extends ErroDeUso {
  constructor() {
    super("Falta confirmar o seu e-mail. Abra o link que enviamos ou peça outro.");
    this.name = "ErroEmailNaoConfirmado";
  }
}

export const MENSAGEM_SEM_SESSAO = "Entre na sua conta para continuar.";

/** A sessão acabou (saiu, venceu ou foi encerrada em outro lugar): o painel leva para Entrar. */
export class ErroSemSessao extends ErroDeUso {
  constructor() {
    super(MENSAGEM_SEM_SESSAO);
    this.name = "ErroSemSessao";
  }
}

// Mesma resposta para e-mail desconhecido e senha errada: não revela quem tem conta.
export const MENSAGEM_NAO_ENTROU = "Não foi possível entrar. Confira o e-mail e a senha ou crie uma conta.";
export const MENSAGEM_ERRO_INESPERADO = "Algo deu errado. Recarregue a página e tente de novo.";

/** Traduz qualquer falha para o texto que pode ser mostrado, sem vazar detalhe interno. */
export function mensagemParaPessoa(erro: unknown): string {
  return erro instanceof ErroDeUso ? erro.message : MENSAGEM_ERRO_INESPERADO;
}
