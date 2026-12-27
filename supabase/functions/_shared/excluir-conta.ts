import { recusar, type Resultado } from "./resposta.ts";

export const MENSAGEM_SENHA_ERRADA = "Senha incorreta. Nada foi excluído.";
export const MENSAGEM_SEM_SESSAO = "Entre na sua conta para continuar.";

interface Usuario { id: string; email: string }

interface Dependencias {
  /** Dono da sessão que veio no pedido. */
  usuario(): Promise<Usuario | null>;
  senhaConfere(email: string, senha: string): Promise<boolean>;
  orgDe(usuarioId: string): Promise<string | null>;
  apagarFotos(orgId: string): Promise<void>;
  apagarOrganizacao(usuarioId: string): Promise<void>;
  apagarConta(usuarioId: string): Promise<void>;
}

/** A ordem importa: se parar no meio, repetir o pedido termina o que faltou. */
export async function tratarExclusao(corpo: unknown, d: Dependencias): Promise<Resultado> {
  const usuario = await d.usuario();
  if (!usuario) return recusar(MENSAGEM_SEM_SESSAO, 401);
  const { senha } = (corpo ?? {}) as Record<string, unknown>;
  if (typeof senha !== "string" || !senha || !(await d.senhaConfere(usuario.email, senha))) return recusar(MENSAGEM_SENHA_ERRADA);
  const orgId = await d.orgDe(usuario.id);
  if (orgId) {
    await d.apagarFotos(orgId);
    await d.apagarOrganizacao(usuario.id);
  }
  await d.apagarConta(usuario.id);
  return { status: 200, corpo: {} };
}
