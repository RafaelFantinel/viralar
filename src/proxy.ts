import type { NextRequest } from "next/server";
import { entrarVoltandoPara } from "@/components/publico/destino";
import { redirecionarCom, renovarSessao } from "@/infrastructure/supabase/servidor";

// Guarda do painel no servidor (modo real): sem sessão, nem chega a página do painel.
export async function proxy(request: NextRequest) {
  const { resposta, entrou } = await renovarSessao(request);
  const { pathname, search } = request.nextUrl;
  if (entrou === false && pathname.startsWith("/painel")) {
    return redirecionarCom(resposta, new URL(entrarVoltandoPara(pathname + search), request.nextUrl.origin));
  }
  return resposta;
}

export const config = { matcher: ["/painel/:path*", "/entrar", "/auth/:path*"] };
