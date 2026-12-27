import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Cat, CircleCheck, CircleX, Dog, Globe, Info, Lock, Network, PawPrint, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Criterio } from "@/domain/compatibilidade";
import { classificarNota } from "@/domain/compatibilidade";
import { MARCA } from "@/domain/marca";
import { NIVEIS, STATUS, TONS_STATUS } from "@/domain/rotulos";
import { iniciais } from "@/domain/texto";
import type { Animal, Nivel, Organizacao, Status } from "@/domain/tipos";

/** Tamanho padrão dos ícones: acompanha o texto, como no protótipo. */
export const ICONE = "size-[1.125em] shrink-0";

export type Tom = "verde" | "ambar" | "vermelho" | "azul" | "roxo" | "cinza";
export const TONS: Record<Tom, string> = {
  verde: "bg-verde-suave text-verde",
  ambar: "bg-ambar-suave text-ambar",
  vermelho: "bg-vermelho-suave text-vermelho",
  azul: "bg-azul-suave text-azul",
  roxo: "bg-roxo-suave text-roxo",
  cinza: "bg-cinza-suave text-tinta-2",
};
export const TONS_TEXTO = { verde: "text-verde", ambar: "text-ambar", vermelho: "text-vermelho" } as const;

const ICONES_NIVEL: Record<Nivel, LucideIcon> = { privado: Lock, rede: Network, vitrine: Globe };
export function IconeNivel({ nivel, className = ICONE }: { nivel: Nivel; className?: string }) {
  const Icone = ICONES_NIVEL[nivel];
  return <Icone className={className} aria-hidden />;
}

export function Marca({ destino = "/" }: { destino?: string }) {
  return (
    <Link href={destino} className="inline-flex items-center gap-2 text-xl font-extrabold tracking-[-0.02em] text-tinta no-underline">
      <PawPrint className="size-6 text-acao" aria-hidden />
      {MARCA}
    </Link>
  );
}

interface PropsFoto { animal: Pick<Animal, "nome" | "especie" | "fotos">; className?: string; preguicosa?: boolean; tamanhos?: string }

export function Foto({ animal, className, preguicosa = true, tamanhos = "(max-width: 720px) 100vw, 400px" }: PropsFoto) {
  const [primeira] = animal.fotos;
  if (!primeira) {
    const IconeEspecie = animal.especie === "gato" ? Cat : Dog;
    return (
      <span role="img" aria-label={`${animal.nome} ainda sem foto`} className={cn("grid aspect-square place-items-center bg-cinza-suave text-tinta-3", className)}>
        <IconeEspecie className="size-[35%]" strokeWidth={1.25} aria-hidden />
      </span>
    );
  }
  const comum = { alt: `Foto de ${animal.nome}`, className: cn("block", className), width: 800, height: 800 };
  // Fotos enviadas pela organização ficam no navegador como data URL; o otimizador de imagens não as aceita.
  // eslint-disable-next-line @next/next/no-img-element
  if (primeira.startsWith("data:")) return <img src={primeira} {...comum} alt={comum.alt} loading={preguicosa ? "lazy" : "eager"} />;
  return <Image src={primeira} {...comum} alt={comum.alt} loading={preguicosa ? "lazy" : "eager"} sizes={tamanhos} />;
}

export function SeloOrg({ org, grande = false }: { org: Pick<Organizacao, "nome" | "cor">; grande?: boolean }) {
  return (
    <span
      aria-hidden
      style={{ "--cor-org": org.cor } as React.CSSProperties}
      className={cn(
        "inline-grid flex-none place-items-center rounded-raio bg-[color-mix(in_srgb,var(--cor-org)_80%,#000)] font-bold text-white",
        grande ? "size-14 text-lg" : "size-10 text-sm",
      )}
    >
      {iniciais(org.nome)}
    </span>
  );
}

export function NomeOrg({ org }: { org: Pick<Organizacao, "nome" | "cor"> }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-[0.45rem]">
      <span className="size-2.5 flex-none rounded-full" style={{ background: org.cor }} />
      {org.nome}
    </span>
  );
}

export function Etiqueta({ tom = "cinza", children, className }: { tom?: Tom; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-[0.3rem] whitespace-nowrap rounded-full px-2 py-0.5 text-[0.8125rem] font-semibold", TONS[tom], className)}>
      {children}
    </span>
  );
}

export const EtiquetaStatus = ({ status, className }: { status: Status; className?: string }) => (
  <Etiqueta tom={TONS_STATUS[status]} className={className}>{STATUS[status]}</Etiqueta>
);

export function EtiquetaNivel({ nivel }: { nivel: Nivel }) {
  return (
    <span className="inline-flex items-center gap-[0.35rem] whitespace-nowrap text-sm text-tinta-2" title={NIVEIS[nivel].resumo}>
      <IconeNivel nivel={nivel} />{NIVEIS[nivel].rotulo}
    </span>
  );
}

export function EtiquetaNota({ nota }: { nota: number }) {
  const { rotulo, tom } = classificarNota(nota);
  return (
    <span className={cn("inline-flex items-center gap-[0.3rem] whitespace-nowrap rounded-full px-2 py-0.5 text-[0.8125rem] font-medium", TONS[tom])}>
      <strong className="tabular-nums">{nota}%</strong> {rotulo.toLowerCase()}
    </span>
  );
}

interface PropsVazio {
  icone: LucideIcon;
  titulo: string;
  texto: string;
  acao?: ReactNode;
  /** O aviso é a página inteira: o título vira o h1 dela. */
  principal?: boolean;
}

export function Vazio({ icone: Icone, titulo, texto, acao, principal = false }: PropsVazio) {
  const Titulo = principal ? "h1" : "h3";
  return (
    <div className="rounded-raio-g border border-dashed border-[#b4bdcd] bg-papel px-6 py-12 text-center">
      <Icone className="inline size-8 align-baseline text-tinta-3" aria-hidden />
      <Titulo className="mt-3">{titulo}</Titulo>
      <p className="mx-auto mt-1.5 max-w-[46ch] text-tinta-2">{texto}</p>
      {acao && <div className="mt-5">{acao}</div>}
    </div>
  );
}

const NOTA_BOA = 0.8;
const NOTA_MEDIA = 0.4;

export function ListaCriterios({ criterios }: { criterios: Criterio[] }) {
  return (
    <ul className="grid gap-2.5 text-[0.9375rem]">
      {criterios.map((c) => {
        const [Icone, tom] = c.nota >= NOTA_BOA ? [CircleCheck, "verde"] as const : c.nota >= NOTA_MEDIA ? [Info, "ambar"] as const : [CircleX, "vermelho"] as const;
        return (
          <li key={c.nome} className="flex items-start gap-2.5">
            {/* Ícone em linha dentro de um span, como no protótipo: dá a mesma altura de linha. */}
            <span className={TONS_TEXTO[tom]}><Icone className={cn(ICONE, "inline align-baseline mt-[0.2em]")} aria-hidden /></span>
            <span><strong className="mr-[0.2rem] font-semibold">{c.nome}</strong> {c.texto}</span>
          </li>
        );
      })}
    </ul>
  );
}

/** Quadro colorido com ícone, usado em pendências, convivência e notificações. */
export function Quadro({ tom = "cinza", children }: { tom?: Tom; children: ReactNode }) {
  return <span className={cn("grid size-9 flex-none place-items-center rounded-raio", TONS[tom])}>{children}</span>;
}

export const Carregando = () => <p className="py-8 text-tinta-2" role="status">Carregando…</p>;
