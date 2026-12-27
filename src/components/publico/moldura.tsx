"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useLayoutEffect, useState, type ReactNode } from "react";
import { LayoutDashboard, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Marca } from "@/components/comum/exibicao";
import { useConsulta } from "@/components/dados/provedor-dados";

const LINKS = [["/", "Adotar"], ["/encontrar", "Encontrar meu par"], ["/#como-funciona", "Como funciona"], ["/#para-organizacoes", "Para ONGs e protetores"]] as const;

const LINK_TOPO = "py-2 font-medium text-tinta-2 no-underline hover:text-tinta hover:underline hover:decoration-acao hover:decoration-2 hover:underline-offset-[0.45em] aria-[current=page]:text-tinta aria-[current=page]:underline aria-[current=page]:decoration-acao aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-[0.45em]";

function ConteudoTopo({ atual }: { atual: string }) {
  const [aberto, setAberto] = useState(false);
  const sessao = useConsulta((r) => r.sessao.orgAtual());
  // Fecha o menu móvel quando a página fica escondida pela navegação.
  useLayoutEffect(() => () => setAberto(false), []);
  return (
    <header className="relative border-b border-linha bg-papel">
      <div className="limite flex min-h-[4.25rem] items-center justify-between gap-4">
        <Marca />
        <Button variant="icone" className="lg:hidden" aria-expanded={aberto} aria-controls="menu-publico" aria-label="Menu" onClick={() => setAberto((a) => !a)}>
          <Menu aria-hidden />
        </Button>
        <nav
          id="menu-publico"
          aria-label="Principal"
          className={cn(
            "flex items-center gap-7",
            "max-lg:absolute max-lg:inset-x-0 max-lg:top-[4.25rem] max-lg:z-20 max-lg:grid max-lg:gap-1 max-lg:border-b max-lg:border-linha max-lg:bg-papel max-lg:px-6 max-lg:pt-4 max-lg:pb-6 max-lg:shadow-sombra",
            !aberto && "max-lg:hidden",
          )}
        >
          {LINKS.map(([href, rotulo]) => (
            <Link key={href} href={href} className={LINK_TOPO} aria-current={href === atual ? "page" : undefined} onNavigate={() => setAberto(false)}>{rotulo}</Link>
          ))}
          {sessao.dados
            ? <Link className={buttonVariants()} href="/painel"><LayoutDashboard aria-hidden />Meu painel</Link>
            : <Link className={buttonVariants()} href="/entrar">Entrar</Link>}
        </nav>
      </div>
    </header>
  );
}

function TopoComRota() {
  return <ConteudoTopo atual={usePathname()} />;
}

export function Topo() {
  return <Suspense fallback={<ConteudoTopo atual="" />}><TopoComRota /></Suspense>;
}

const APRESENTACAO = "Rede colaborativa de adoção: cada ONG ou protetor cuida do próprio ambiente e escolhe, animal por animal, o que compartilha.";

export function Rodape() {
  return (
    <footer className="border-t border-linha">
      <div className="limite flex justify-between gap-10 py-10 max-md:flex-col">
        <div>
          <Marca />
          <p className="mt-3 max-w-[46ch] text-[0.9375rem] text-tinta-2">{APRESENTACAO}</p>
        </div>
        <nav aria-label="Rodapé" className="grid grid-cols-[repeat(2,auto)] content-start gap-x-8 gap-y-1 max-xs:grid-cols-1 [&_a]:py-1.5 [&_a]:text-[0.9375rem] [&_a]:text-tinta">
          <Link href="/">Animais para adoção</Link>
          <Link href="/encontrar">Encontrar meu par</Link>
          <Link href="/cadastro">Cadastrar ONG ou protetor</Link>
          <Link href="/entrar">Entrar no painel</Link>
          <Link href="/privacidade">Privacidade</Link>
        </nav>
      </div>
    </footer>
  );
}

export function PularParaConteudo() {
  return (
    <a href="#conteudo" className="fixed top-[-4rem] left-4 z-50 rounded-raio bg-tinta px-4 py-2.5 text-white focus:top-4">
      Ir para o conteúdo
    </a>
  );
}

/** Topo, conteúdo e rodapé da área pública. */
export function MolduraPublica({ children }: { children: ReactNode }) {
  return (
    <>
      <PularParaConteudo />
      <Topo />
      <main id="conteudo" tabIndex={-1} className="outline-0">{children}</main>
      <Rodape />
    </>
  );
}
