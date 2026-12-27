// Traduz o que o Supabase devolve para o que a tela sabe mostrar. Só ErroDeUso chega à pessoa como está.
import type { PostgrestError, SupabaseClient } from "@supabase/supabase-js";
import { FunctionsHttpError, isAuthError, isAuthSessionMissingError } from "@supabase/supabase-js";
import { ErroDeUso, ErroEmailNaoConfirmado, ErroSemSessao, MENSAGEM_NAO_ENTROU } from "@/application/erros";

export const MENSAGEM_MUITAS_TENTATIVAS = "Muitas tentativas. Espere alguns minutos e tente de novo.";

// interno.recusar() no banco marca as recusas de regra com este hint.
const HINT_ERRO_DE_USO = "erro_de_uso";
const SEM_PERMISSAO = "42501";
// PostgREST: token expirado ou inválido.
const TOKEN_RECUSADO = ["PGRST301", "PGRST303"];

const ERROS_DE_CONTA: Record<string, () => Error> = {
  invalid_credentials: () => new ErroDeUso(MENSAGEM_NAO_ENTROU),
  email_not_confirmed: () => new ErroEmailNaoConfirmado(),
  over_request_rate_limit: () => new ErroDeUso(MENSAGEM_MUITAS_TENTATIVAS),
  over_email_send_rate_limit: () => new ErroDeUso(MENSAGEM_MUITAS_TENTATIVAS),
  weak_password: () => new ErroDeUso("Escolha uma senha mais forte, com pelo menos 8 caracteres."),
  same_password: () => new ErroDeUso("Use uma senha diferente da atual."),
  session_not_found: () => new ErroSemSessao(),
  session_expired: () => new ErroSemSessao(),
  refresh_token_not_found: () => new ErroSemSessao(),
  bad_jwt: () => new ErroSemSessao(),
};

const ehErroDoBanco = (erro: unknown): erro is PostgrestError =>
  typeof erro === "object" && erro !== null && "code" in erro && "message" in erro && "hint" in erro;

/** Erros que não são de regra voltam como estão: o provedor de dados mostra a mensagem genérica e registra o detalhe. */
export function traduzirErro(erro: unknown): Error {
  if (isAuthSessionMissingError(erro)) return new ErroSemSessao();
  if (isAuthError(erro)) return ERROS_DE_CONTA[erro.code ?? ""]?.() ?? erro;
  if (ehErroDoBanco(erro)) {
    if (erro.hint === HINT_ERRO_DE_USO) return new ErroDeUso(erro.message);
    // Sem sessão, a API trata a pessoa como visitante, que não lê nem escreve dados de gestão.
    if (erro.code === SEM_PERMISSAO || TOKEN_RECUSADO.includes(erro.code)) return new ErroSemSessao();
    return Object.assign(new Error(erro.message), { codigo: erro.code });
  }
  return erro instanceof Error ? erro : new Error(String(erro));
}

/** Resultado de uma chamada ao Supabase: devolve os dados ou lança o erro já traduzido. */
export function resultado<T>({ data, error }: { data: T | null; error: unknown }): T {
  if (error) throw traduzirErro(error);
  return data as T;
}

/** Chama uma função do banco (RPC) e devolve o resultado, ou lança o erro traduzido. */
export async function chamar<T = void>(cliente: SupabaseClient, funcao: string, argumentos?: Record<string, unknown>): Promise<T> {
  return resultado<T>(await cliente.rpc(funcao, argumentos));
}

const NAO_AUTORIZADO = 401;

/** Chama uma Edge Function. Recusa com { mensagem } vira ErroDeUso; o resto continua sendo erro interno. */
export async function chamarFuncao<T>(cliente: SupabaseClient, funcao: string, corpo: Record<string, unknown>): Promise<T> {
  const { data, error } = await cliente.functions.invoke<T>(funcao, { body: corpo });
  if (error instanceof FunctionsHttpError) {
    const resposta = error.context as Response;
    if (resposta.status === NAO_AUTORIZADO) throw new ErroSemSessao();
    const { mensagem } = (await resposta.json().catch(() => ({}))) as { mensagem?: string };
    if (mensagem) throw new ErroDeUso(mensagem);
  }
  if (error) throw traduzirErro(error);
  return data as T;
}
