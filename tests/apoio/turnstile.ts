// Lugar do script da Cloudflare nos testes de tela: aprova na hora, ou quando o teste mandar.
import { vi } from "vitest";
import type { Turnstile } from "@/components/publico/verificacao";

type Opcoes = Parameters<Turnstile["render"]>[1];

export function instalarTurnstile({ aprovar = true } = {}) {
  const montagens: Opcoes[] = [];
  const render = vi.fn((_: HTMLElement, opcoes: Opcoes) => {
    montagens.push(opcoes);
    if (aprovar) opcoes.callback(`token-${montagens.length}`);
    return String(montagens.length);
  });
  window.turnstile = { render, remove: vi.fn() };
  vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "chave-de-teste");
  return { montagens };
}
