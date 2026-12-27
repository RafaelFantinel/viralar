"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useId, useRef, type ReactNode } from "react";
import { ArrowLeft, HandHeart, House, Pencil, Plus, Repeat, Search, SearchX, Share2, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { Carregando, EtiquetaStatus, Foto, ICONE, Quadro, Vazio } from "@/components/comum/exibicao";
import { SELETOR } from "@/components/comum/formulario";
import type { Repositorio } from "@/application/portas";
import { useAcao, useConsulta, type EstadoConsulta } from "@/components/dados/provedor-dados";
import { calcularCompatibilidade } from "@/domain/compatibilidade";
import { estaAberta, NIVEIS, STATUS, STATUS_MANUAIS, TIPOS_MOVIMENTACAO } from "@/domain/rotulos";
import { resumoAnimal, tempoAtras } from "@/domain/texto";
import type { Animal, Lar, Movimentacao, Nivel, Organizacao, OrganizacaoPublica, Perfil, Solicitacao, StatusManual, TipoMovimentacao } from "@/domain/tipos";

/** Caixa branca com borda (.bloco). */
export const BLOCO = "rounded-raio-g border border-linha bg-papel p-5";
/** Título de seção dentro de um bloco. */
export const TITULO_BLOCO = "mb-4 text-[1.0625rem]";
/** Cabeçalho de bloco com título e link à direita. */
export const TOPO_BLOCO = "mb-4 flex items-center justify-between gap-4 [&_a]:text-[0.9375rem] [&_h2]:text-[1.0625rem]";
/** Seletor compacto usado em cartões e tabelas (.seletor-status). */
export const SELETOR_COMPACTO = cn(SELETOR, "w-auto min-w-[8.5rem] min-h-[2.375rem] py-1 text-[0.9375rem] max-md:min-h-11");
/** Ficha de dados com ícone (.ficha-dados). */
export const FICHA_DADOS = "mt-2.5 grid gap-[0.3rem] text-[0.875rem] text-tinta-2 [&>li]:flex [&>li]:items-center [&>li]:gap-2";
/** Lista de linhas separadas (.linhas). */
export const LINHAS = "[&>li]:flex [&>li]:items-center [&>li]:justify-between [&>li]:gap-4 [&>li]:py-2.5 [&>li+li]:border-t [&>li+li]:border-linha";
/** Tabela (.tabela). */
export const TABELA = "relative overflow-x-auto rounded-raio-g border border-linha bg-papel [&_table]:w-full [&_table]:border-collapse [&_table]:text-[0.9375rem] [&_th]:whitespace-nowrap [&_th]:text-left [&_th]:text-sm [&_th]:font-semibold [&_th]:text-tinta-2 [&_th,&_td]:px-4 [&_th,&_td]:py-3 [&_td]:align-middle [&_tbody_tr]:border-t [&_tbody_tr]:border-linha [&_tbody_tr:hover]:bg-[#fafbfc]";
/** Linha de filtros acima das listas (.filtros-linha). */
export const FILTROS_LINHA = "mb-5 flex flex-wrap items-center gap-3";
/** Grade de cartões de animal (.mosaico). */
export const MOSAICO = "grid grid-cols-[repeat(auto-fill,minmax(min(15rem,100%),1fr))] gap-5";
/** Opções em lista vertical (.niveis, .opcoes-lar). */
export const LISTA_OPCOES = "grid gap-2";

const ContextoOrg = createContext<Organizacao | null>(null);
export const ProvedorOrg = ContextoOrg.Provider;

/**
 * A organização logada. A casca mantém as telas na árvore mesmo sem sessão (ocultas), para o Next validar a rota;
 * por isso só leia a organização dentro de <ComDados> ou de <ComOrg>, que esperam a sessão.
 */
export function useOrg(): Organizacao {
  const org = useContext(ContextoOrg);
  if (!org) throw new Error("useOrg precisa estar dentro da casca do painel, com sessão.");
  return org;
}

/** Espera a sessão antes de mostrar uma tela que precisa da organização logo de início. */
export function ComOrg({ children }: { children: (org: Organizacao) => ReactNode }) {
  const org = useContext(ContextoOrg);
  return org ? <>{children(org)}</> : <Carregando />;
}

/** A nota da compatibilidade usa a cidade da organização dona do animal. */
export function compatibilidade(perfil: Perfil, animal: Animal, organizacoes: OrganizacaoPublica[]) {
  return calcularCompatibilidade(perfil, animal, organizacoes.find((o) => o.id === animal.orgId)?.cidade ?? "");
}

interface PropsCabecalho { titulo: string; texto?: ReactNode; acoes?: ReactNode }

/** Cabeçalho de cada tela. O título recebe o foco sempre que a tela aparece, como na troca de rota do protótipo. */
/** Foco no título sempre que a tela aparece (o Next mantém telas visitadas montadas e só as mostra de novo). */
export function useFocoAoMostrar<E extends HTMLElement>() {
  const alvo = useRef<E>(null);
  useEffect(() => { alvo.current?.focus({ preventScroll: true }); }, []);
  return alvo;
}

export function Cabecalho({ titulo, texto, acoes }: PropsCabecalho) {
  const titulo1 = useFocoAoMostrar<HTMLHeadingElement>();
  return (
    <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 ref={titulo1} tabIndex={-1} className="outline-0">{titulo}</h1>
        {texto && <p className="mt-1 max-w-[72ch] text-tinta-2">{texto}</p>}
      </div>
      {acoes && <div className="flex flex-wrap gap-2 max-md:w-full max-md:*:flex-auto">{acoes}</div>}
    </header>
  );
}

export function Voltar({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="mb-3 inline-flex min-h-9 items-center gap-2 font-medium text-tinta-2 no-underline hover:text-tinta hover:underline">
      <ArrowLeft className={ICONE} aria-hidden />{children}
    </Link>
  );
}

interface PropsMiniatura { animal: Animal; linha2?: ReactNode; destino?: string; className?: string }

export function Miniatura({ animal, linha2 = resumoAnimal(animal), destino = `/painel/animais/${animal.id}`, className }: PropsMiniatura) {
  return (
    <Link href={destino} className={cn("group/mini inline-flex min-w-0 items-center gap-3 text-inherit no-underline", className)}>
      <Foto animal={animal} tamanhos="48px" className="size-12 flex-none rounded-raio object-cover" />
      <span className="min-w-0">
        <strong className="group-hover/mini:underline group-hover/mini:underline-offset-[0.2em]">{animal.nome}</strong>
        <small className="block text-sm text-tinta-2">{linha2}</small>
      </span>
    </Link>
  );
}

export function NaoEncontrado() {
  return (
    <Vazio
      principal
      icone={Search}
      titulo="Não encontramos este registro"
      texto="Ele pode ter sido excluído ou pertencer a outra organização."
      acao={<Link className={buttonVariants()} href="/painel">Voltar ao início</Link>}
    />
  );
}

/** Endereço do painel que não leva a nenhuma tela. */
export function PaginaDoPainelNaoEncontrada() {
  return (
    <Vazio
      principal
      icone={SearchX}
      titulo="Página não encontrada"
      texto="O endereço pode ter mudado ou ter sido digitado errado."
      acao={<Link className={buttonVariants()} href="/painel">Voltar ao início</Link>}
    />
  );
}

export function useMudarStatus() {
  const agir = useAcao();
  return (animal: Animal, status: StatusManual) => agir((r) => r.animais.mudarStatus(animal.id, status), `Status alterado para ${STATUS[status]}.`);
}

export function useMudarNivel() {
  const agir = useAcao();
  return (animal: Animal, nivel: Nivel) => agir((r) => r.animais.mudarNivel(animal.id, nivel), `${NIVEIS[nivel].rotulo}: ${NIVEIS[nivel].resumo.toLowerCase()}.`);
}

/** Adotado não se escolhe à mão: aparece só como etiqueta. */
export function SeletorStatus({ animal, className }: { animal: Animal; className?: string }) {
  const id = useId();
  const mudar = useMudarStatus();
  if (animal.status === "adotado") return <EtiquetaStatus status="adotado" />;
  return (
    <>
      <label className="sr-only" htmlFor={id}>Status de {animal.nome}</label>
      <select id={id} className={cn(SELETOR_COMPACTO, className)} value={animal.status} onChange={(e) => mudar(animal, e.target.value as StatusManual)}>
        {Object.entries(STATUS_MANUAIS).map(([valor, rotulo]) => <option key={valor} value={valor}>{rotulo}</option>)}
      </select>
    </>
  );
}

export function SeletorNivel({ animal }: { animal: Animal }) {
  const id = useId();
  const mudar = useMudarNivel();
  return (
    <>
      <label className="sr-only" htmlFor={id}>Quem vê {animal.nome}</label>
      <select id={id} className={SELETOR_COMPACTO} value={animal.nivel} onChange={(e) => mudar(animal, e.target.value as Nivel)}>
        {Object.entries(NIVEIS).map(([valor, n]) => <option key={valor} value={valor}>{n.rotulo}</option>)}
      </select>
    </>
  );
}

export const ICONES_MOVIMENTACAO: Record<TipoMovimentacao, LucideIcon> = {
  entrada: Plus, status: Repeat, lar: House, compartilhamento: Share2, adocao: HandHeart, devolucao: ArrowLeft, edicao: Pencil,
};
export { TIPOS_MOVIMENTACAO };

const hora = (data: number) => new Date(data).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

export function ListaMovimentos({ lista, animais, compacta = false }: { lista: Movimentacao[]; animais: Animal[]; compacta?: boolean }) {
  if (!lista.length) return <p className="text-tinta-2">Nenhuma movimentação ainda.</p>;
  return (
    <ol className="grid gap-3.5">
      {lista.map((m) => {
        const Icone = ICONES_MOVIMENTACAO[m.tipo];
        return (
          <li key={m.id} className="flex items-center gap-3">
            <Quadro><Icone className={ICONE} aria-hidden /></Quadro>
            <div>
              <p className="text-[0.9375rem] leading-[1.35]">{m.texto}</p>
              <small className="text-sm text-tinta-2">
                <Link href={`/painel/animais/${m.animalId}`} className="text-inherit">{animais.find((a) => a.id === m.animalId)?.nome}</Link>,{" "}
                <time dateTime={new Date(m.data).toISOString()}>{compacta ? tempoAtras(m.data) : hora(m.data)}</time>
              </small>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** O ambiente da organização logada e o que ela pode ver da rede. Os volumes de hoje cabem numa leitura só. */
export interface DadosPainel {
  animais: Animal[];
  solicitacoes: Solicitacao[];
  lares: Lar[];
  movimentacoes: Movimentacao[];
  organizacoes: OrganizacaoPublica[];
  vitrine: Animal[];
}

async function carregarPainel(r: Repositorio): Promise<DadosPainel> {
  const [animais, solicitacoes, lares, movimentacoes, organizacoes, vitrine] = await Promise.all([
    r.animais.meusAnimais(), r.solicitacoes.minhasSolicitacoes(), r.animais.meusLares(), r.animais.minhasMovimentacoes(),
    r.vitrine.organizacoes(), r.vitrine.vitrine(),
  ]);
  return { animais, solicitacoes, lares, movimentacoes, organizacoes, vitrine };
}

export const useDadosPainel = () => useConsulta(carregarPainel);

/** Mostra carregando ou erro até a consulta responder. */
// Espera também a sessão: no modo real ela vem da rede e pode chegar depois dos dados da tela.
export function ComDados<T>({ consulta, children }: { consulta: EstadoConsulta<T>; children: (dados: T) => ReactNode }) {
  const org = useContext(ContextoOrg);
  if (consulta.carregando || (!org && consulta.erro === undefined)) return <Carregando />;
  if (consulta.erro !== undefined) return <p role="alert" className="text-vermelho">{consulta.erro}</p>;
  return <>{children(consulta.dados)}</>;
}

export const abertasDoAnimal = (solicitacoes: Solicitacao[], animalId: string) => solicitacoes.filter((s) => s.animalId === animalId && estaAberta(s.etapa));
