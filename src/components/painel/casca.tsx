"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  Bell, ChartColumn, ExternalLink, HandHeart, History, House, LayoutDashboard, LogOut, Menu, Network, PawPrint, Search, Settings, Sparkles, Users, X,
  type LucideIcon,
} from "lucide-react";
import type { Repositorio } from "@/application/portas";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ICONE, Marca, SeloOrg } from "@/components/comum/exibicao";
import { useAcao, useConsulta } from "@/components/dados/provedor-dados";
import { descreverTipo } from "@/components/publico/entrar";
import type { Organizacao } from "@/domain/tipos";
import { ProvedorOrg } from "./comum";

type Rota = "inicio" | "animais" | "lares" | "movimentacoes" | "interessados" | "adocoes" | "rede" | "compatibilidade" | "notificacoes" | "indicadores";

const MENU: [string, [Rota, string, LucideIcon][]][] = [
  ["Organização", [["inicio", "Início", LayoutDashboard], ["animais", "Animais", PawPrint], ["lares", "Lares temporários", House], ["movimentacoes", "Movimentações", History]]],
  ["Conexão", [["interessados", "Interessados", Users], ["adocoes", "Adoções", HandHeart], ["rede", "Rede", Network]]],
  ["Inteligência", [["compatibilidade", "Compatibilidade", Sparkles], ["notificacoes", "Notificações", Bell], ["indicadores", "Indicadores", ChartColumn]]],
];

const enderecoDe = (rota: string) => (rota === "inicio" ? "/painel" : `/painel/${rota}`);
/** Item do menu da rota atual: o primeiro trecho depois de /painel. */
export const rotaAtiva = (caminho: string) => caminho.split("/")[2] ?? "inicio";

interface Sessao { org: Organizacao | null; novas: number; naoLidas: number }

async function carregarSessao(r: Repositorio): Promise<Sessao> {
  const org = await r.sessao.orgAtual();
  if (!org) return { org: null, novas: 0, naoLidas: 0 };
  const [solicitacoes, notificacoes] = await Promise.all([r.solicitacoes.minhasSolicitacoes(), r.rede.minhasNotificacoes()]);
  return { org, novas: solicitacoes.filter((s) => s.etapa === "nova").length, naoLidas: notificacoes.filter((n) => !n.lida).length };
}

const ITEM_MENU = "flex min-h-[2.375rem] w-full items-center gap-3 rounded-raio border-0 bg-transparent px-2.5 py-1.5 text-left text-[0.9375rem] font-medium text-tinta-2 no-underline hover:bg-fundo hover:text-tinta aria-[current=page]:bg-acao-suave aria-[current=page]:font-semibold aria-[current=page]:text-acao-escura max-lg:min-h-11";

function Contador({ valor, rotulo }: { valor: number; rotulo: string }) {
  if (valor <= 0) return null;
  return (
    <span className="ml-auto min-w-[1.375rem] rounded-full bg-acao px-1.5 text-center text-[0.8125rem] leading-[1.375rem] font-semibold text-white">
      {valor}<span className="sr-only"> {rotulo}</span>
    </span>
  );
}

interface PropsMenu { sessao: Sessao & { org: Organizacao }; ativa: string; aberto: boolean; aoFechar: () => void; fechar: React.RefObject<HTMLButtonElement | null> }

function MenuLateral({ sessao, ativa, aberto, aoFechar, fechar }: PropsMenu) {
  const { org, novas, naoLidas } = sessao;
  const agir = useAcao();
  const router = useRouter();
  const contagens: Partial<Record<Rota, [number, string]>> = { interessados: [novas, "novos"], notificacoes: [naoLidas, "não lidas"] };
  const sair = async () => { if ((await agir((r) => r.sessao.sair())).ok) router.push("/entrar"); };
  return (
    <aside
      id="menu-painel"
      className={cn(
        "sticky top-0 flex h-dvh flex-col gap-4 overflow-y-auto border-r border-linha bg-papel px-3.5 py-4.5",
        "max-lg:fixed max-lg:left-0 max-lg:z-30 max-lg:w-[min(19rem,88vw)]",
        // Ao abrir, a visibilidade muda na hora para o foco poder entrar no menu; ao fechar, espera o deslize terminar.
        aberto
          ? "max-lg:visible max-lg:translate-x-0 max-lg:shadow-sombra max-lg:[transition:translate_200ms_var(--ease-suave)]"
          : "max-lg:invisible max-lg:-translate-x-full max-lg:[transition:translate_200ms_var(--ease-suave),visibility_0s_200ms]",
      )}
    >
      <div className="flex min-h-9 items-center justify-between px-2"><Marca /><Button ref={fechar} variant="icone" className="lg:hidden" aria-label="Fechar menu" onClick={aoFechar}><X aria-hidden /></Button></div>
      <div className="flex items-center gap-3 rounded-raio p-2.5" style={{ background: `color-mix(in srgb, ${org.cor} 11%, #fff)` }}>
        <SeloOrg org={org} />
        <div><strong className="block text-[0.9375rem] leading-[1.2]">{org.nome}</strong><small className="text-[0.8125rem] text-tinta-2">{descreverTipo(org)}</small></div>
      </div>
      <nav aria-label="Painel">
        {MENU.map(([grupo, itens], i) => (
          <div key={grupo}>
            <h2 className={cn("px-2.5 pb-1 text-[0.8125rem] font-semibold tracking-normal text-tinta-3", i > 0 && "pt-3.5")}>{grupo}</h2>
            <ul>
              {itens.map(([rota, rotulo, Icone]) => {
                const conta = contagens[rota];
                return (
                  <li key={rota}>
                    <Link href={enderecoDe(rota)} className={ITEM_MENU} aria-current={rota === ativa ? "page" : undefined} onNavigate={aoFechar}>
                      <Icone className={ICONE} aria-hidden />{rotulo}{conta && <Contador valor={conta[0]} rotulo={conta[1]} />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <ul className="mt-auto border-t border-linha pt-3">
        <li><Link href="/painel/ajustes" className={ITEM_MENU} aria-current={ativa === "ajustes" ? "page" : undefined} onNavigate={aoFechar}><Settings className={ICONE} aria-hidden />Ajustes</Link></li>
        <li><Link href="/" className={ITEM_MENU}><ExternalLink className={ICONE} aria-hidden />Ver vitrine pública</Link></li>
        <li><button type="button" className={ITEM_MENU} onClick={sair}><LogOut className={ICONE} aria-hidden />Sair ou trocar de conta</button></li>
      </ul>
    </aside>
  );
}

function BarraSuperior({ org, naoLidas, aoAbrirMenu, abrir }: { org: Organizacao; naoLidas: number; aoAbrirMenu: () => void; abrir: React.RefObject<HTMLButtonElement | null> }) {
  const router = useRouter();
  const buscar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const busca = String(new FormData(e.currentTarget).get("busca") ?? "").trim();
    router.push(busca ? `/painel/animais?busca=${encodeURIComponent(busca)}` : "/painel/animais");
  };
  return (
    <header className="sticky top-0 z-10 flex min-h-16 items-center gap-3 border-b border-linha bg-papel px-8 py-2 max-lg:px-4">
      <Button ref={abrir} variant="icone" className="lg:hidden" aria-controls="menu-painel" aria-label="Abrir menu" onClick={aoAbrirMenu}><Menu aria-hidden /></Button>
      <form role="search" onSubmit={buscar} className="relative mr-auto max-w-[26rem] flex-1">
        <Search className={cn(ICONE, "pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-tinta-3")} aria-hidden />
        <input type="search" name="busca" placeholder="Buscar nos meus animais" aria-label="Buscar nos meus animais" className="campo-texto border-transparent bg-fundo pl-10 focus:bg-papel" />
      </form>
      <Link href="/painel/notificacoes" className="relative grid size-11 place-items-center rounded-raio text-tinta-2 hover:bg-cinza-suave hover:text-tinta" aria-label={`Notificações, ${naoLidas} não lidas`}>
        <Bell className="size-[1.125em]" aria-hidden />
        {naoLidas > 0 && <span className="absolute top-[0.55rem] right-[0.6rem] size-2.5 rounded-full border-2 border-papel bg-acao" />}
      </Link>
      <Link href="/painel/ajustes" className="border-l border-linha pl-3 text-[0.9375rem] leading-tight text-inherit no-underline max-lg:hidden">
        <strong>{org.responsavel}</strong><small className="block text-[0.8125rem] text-tinta-2">{org.cidade}, {org.uf}</small>
      </Link>
    </header>
  );
}

function useMenuMovel() {
  const [aberto, setAberto] = useState(false);
  const abrir = useRef<HTMLButtonElement>(null);
  const fechar = useRef<HTMLButtonElement>(null);
  const primeiro = useRef(true);
  useLayoutEffect(() => () => setAberto(false), []);
  // Leva o foco para dentro do menu ao abrir e devolve ao botão ao fechar, como no protótipo.
  useEffect(() => {
    if (primeiro.current) { primeiro.current = false; return; }
    (aberto ? fechar : abrir).current?.focus();
  }, [aberto]);
  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (e: KeyboardEvent) => { if (e.key === "Escape") setAberto(false); };
    addEventListener("keydown", aoTeclar);
    return () => removeEventListener("keydown", aoTeclar);
  }, [aberto]);
  return { aberto, abrirMenu: () => setAberto(true), fecharMenu: () => setAberto(false), abrir, fechar };
}

/** Casca do painel. Sem organização na sessão, leva para Entrar antes de mostrar qualquer dado. */
export function CascaPainel({ caminho, children }: { caminho: string; children: ReactNode }) {
  const consulta = useConsulta(carregarSessao);
  const router = useRouter();
  const menu = useMenuMovel();
  const semSessao = consulta.dados?.org === null;
  useEffect(() => { if (semSessao) router.replace("/entrar"); }, [semSessao, router]);

  const sessao = consulta.dados;
  if (consulta.erro) return <p role="alert" className="p-8 text-vermelho">{consulta.erro}</p>;
  // Sem sessão confirmada, a tela continua na árvore, mas oculta e sem organização: o Next precisa
  // renderizar o segmento para validar a navegação, e nenhum dado do painel aparece.
  if (!sessao?.org) return <ProvedorOrg value={null}><div className="min-h-dvh bg-fundo"><div hidden>{children}</div></div></ProvedorOrg>;
  const comOrg = { ...sessao, org: sessao.org };
  return (
    <ProvedorOrg value={sessao.org}>
      <div className="grid min-h-dvh grid-cols-[16.5rem_minmax(0,1fr)] bg-fundo max-lg:grid-cols-[minmax(0,1fr)]">
        <MenuLateral sessao={comOrg} ativa={rotaAtiva(caminho)} aberto={menu.aberto} aoFechar={menu.fecharMenu} fechar={menu.fechar} />
        {menu.aberto && <div className="fixed inset-0 z-20 bg-[rgb(20_33_61/0.5)] lg:hidden" aria-hidden onClick={menu.fecharMenu} />}
        <div className="min-w-0">
          <BarraSuperior org={sessao.org} naoLidas={sessao.naoLidas} aoAbrirMenu={menu.abrirMenu} abrir={menu.abrir} />
          <main id="conteudo" tabIndex={-1} className="max-w-[92rem] p-8 outline-0 max-lg:px-4 max-lg:pt-5 max-lg:pb-12">{children}</main>
        </div>
      </div>
    </ProvedorOrg>
  );
}

function CascaComRota({ children }: { children: ReactNode }) {
  return <CascaPainel caminho={usePathname()}>{children}</CascaPainel>;
}

export function CascaPelaRota({ children }: { children: ReactNode }) {
  return <Suspense fallback={<div className="min-h-dvh bg-fundo" />}><CascaComRota>{children}</CascaComRota></Suspense>;
}
