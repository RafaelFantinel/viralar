/** Erro de regra de negócio: a mensagem é escrita para a pessoa e pode ir direto para a tela. */
export class ErroDeUso extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = "ErroDeUso";
  }
}

export const MENSAGEM_ERRO_INESPERADO = "Algo deu errado. Recarregue a página e tente de novo.";

/** Traduz qualquer falha para o texto que pode ser mostrado, sem vazar detalhe interno. */
export function mensagemParaPessoa(erro: unknown): string {
  return erro instanceof ErroDeUso ? erro.message : MENSAGEM_ERRO_INESPERADO;
}
