// Para onde ir depois de entrar. Só caminhos do painel: um ?volta= vindo de fora não leva a outro site.
export const PAINEL = "/painel";

export function destinoSeguro(volta: string | null | undefined): string {
  if (!volta || !volta.startsWith(PAINEL) || volta.startsWith("//") || volta.includes("\\")) return PAINEL;
  const depois = volta.slice(PAINEL.length);
  return depois === "" || depois.startsWith("/") || depois.startsWith("?") ? volta : PAINEL;
}

/** Endereço de Entrar que volta para a página pedida depois do login. */
export const entrarVoltandoPara = (caminho: string) => (caminho === PAINEL ? "/entrar" : `/entrar?volta=${encodeURIComponent(caminho)}`);

/** Lido na hora de enviar, e não por useSearchParams: a tela Entrar não precisa de Suspense para isso. */
export const destinoDaUrl = () => destinoSeguro(new URLSearchParams(window.location.search).get("volta"));
