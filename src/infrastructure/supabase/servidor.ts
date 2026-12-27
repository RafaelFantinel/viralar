// Cliente do Supabase do lado do servidor: só lê e grava os cookies da sessão. Usado pelo proxy e pela rota dos links.
import { createServerClient } from "@supabase/ssr";
import type { EmailOtpType, SupabaseClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { exigirConfiguracao } from "./configuracao";

export interface CookieParaGravar { name: string; value: string; options?: Record<string, unknown> }
export interface PoteDeCookies {
  ler(): { name: string; value: string }[];
  gravar(cookies: CookieParaGravar[], cabecalhos: Record<string, string>): void;
}

export function criarClienteServidor(pote: PoteDeCookies): SupabaseClient {
  const config = exigirConfiguracao();
  return createServerClient(config.url, config.chavePublica, {
    cookies: { getAll: () => pote.ler(), setAll: (cookies, cabecalhos) => pote.gravar(cookies, cabecalhos) },
  });
}

export const AVISO_LINK_VENCIDO = "link-vencido";

// Os modelos de e-mail mandam type=email (confirmar cadastro) ou type=recovery (senha nova).
const DESTINOS: Partial<Record<EmailOtpType, string>> = { email: "/painel", signup: "/painel", recovery: "/entrar/nova-senha" };

/** Troca o token do link por sessão e diz para onde ir. Link vencido, já usado ou adulterado leva ao aviso em Entrar. */
export async function destinoDoLink(cliente: SupabaseClient, tokenHash: string | null, tipo: string | null): Promise<string> {
  const vencido = `/entrar?aviso=${AVISO_LINK_VENCIDO}`;
  const destino = tipo ? DESTINOS[tipo as EmailOtpType] : undefined;
  if (!tokenHash || !destino) return vencido;
  const { error } = await cliente.auth.verifyOtp({ token_hash: tokenHash, type: tipo as EmailOtpType });
  return error ? vencido : destino;
}

/** Renova a sessão a cada pedido e devolve se há alguém entrado. */
export async function renovarSessao(request: NextRequest): Promise<{ resposta: NextResponse; entrou: boolean }> {
  let resposta = NextResponse.next({ request });
  const cliente = criarClienteServidor({
    ler: () => request.cookies.getAll(),
    gravar: (lista, cabecalhos) => {
      lista.forEach(({ name, value }) => request.cookies.set(name, value));
      resposta = NextResponse.next({ request });
      lista.forEach(({ name, value, options }) => resposta.cookies.set(name, value, options));
      Object.entries(cabecalhos).forEach(([nome, valor]) => resposta.headers.set(nome, valor));
    },
  });
  // Nada entre criar o cliente e getClaims: é o getClaims que renova o token e grava os cookies novos.
  const { data } = await cliente.auth.getClaims();
  return { resposta, entrou: Boolean(data?.claims) };
}

/** Redireciona levando os cookies renovados, para a sessão não se perder no caminho. */
export function redirecionarCom(resposta: NextResponse, destino: URL): NextResponse {
  const redirecionamento = NextResponse.redirect(destino);
  resposta.cookies.getAll().forEach((cookie) => redirecionamento.cookies.set(cookie));
  return redirecionamento;
}
