"use client";

import { useEffect, useRef, useState } from "react";
import { chaveDaVerificacao } from "@/lib/verificacao";

const ENDERECO = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

interface OpcoesTurnstile {
  sitekey: string;
  language: string;
  theme: "light";
  size: "flexible";
  callback: (token: string) => void;
  "expired-callback": () => void;
  "error-callback": () => void;
}

export interface Turnstile {
  render(alvo: HTMLElement, opcoes: OpcoesTurnstile): string;
  remove(id: string): void;
}

declare global { interface Window { turnstile?: Turnstile } }

let carregando: Promise<Turnstile> | undefined;

/** Carrega o script uma vez; se falhar, a próxima montagem tenta de novo. */
function carregarTurnstile(): Promise<Turnstile> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  carregando ??= new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement("script");
    const falhar = () => { carregando = undefined; script.remove(); reject(new Error("O script do Turnstile não carregou.")); };
    script.src = ENDERECO;
    script.async = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : falhar());
    script.onerror = falhar;
    document.head.append(script);
  });
  return carregando;
}

// Lidas pelo nome inteiro: o Next só embute no bundle as variáveis escritas assim.
const chaveDoSite = () => chaveDaVerificacao({ chave: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY, supabase: process.env.NEXT_PUBLIC_SUPABASE_URL });

/** Verificação contra robôs. Entrega o token quando a pessoa passa e texto vazio quando ele vence ou falha. */
export function Verificacao({ aoMudar }: { aoMudar: (token: string) => void }) {
  const alvo = useRef<HTMLDivElement>(null);
  const avisar = useRef(aoMudar);
  const [falhou, setFalhou] = useState(false);
  useEffect(() => { avisar.current = aoMudar; }, [aoMudar]);

  useEffect(() => {
    let ativa = true;
    let remover = () => {};
    const falhar = (erro: unknown) => {
      if (!ativa) return;
      console.error("Verificação contra robôs indisponível", erro);
      avisar.current("");
      setFalhou(true);
    };
    const mostrar = (turnstile: Turnstile) => {
      const sitekey = chaveDoSite();
      if (!sitekey) throw new Error("Falta NEXT_PUBLIC_TURNSTILE_SITE_KEY.");
      if (!ativa || !alvo.current) return;
      const id = turnstile.render(alvo.current, {
        sitekey, language: "pt-BR", theme: "light", size: "flexible",
        callback: (token) => { setFalhou(false); avisar.current(token); },
        "expired-callback": () => avisar.current(""),
        "error-callback": () => falhar("error-callback"),
      });
      remover = () => turnstile.remove(id);
    };
    carregarTurnstile().then(mostrar).catch(falhar);
    return () => { ativa = false; avisar.current(""); remover(); };
  }, []);

  return (
    <div className="max-w-[25rem]">
      <div ref={alvo} className="min-h-[4.0625rem]" />
      {falhou && <p role="alert" className="mt-1.5 text-sm font-medium text-vermelho">Não conseguimos carregar a verificação contra robôs. Confira a conexão ou o bloqueador de anúncios e recarregue a página.</p>}
    </div>
  );
}
