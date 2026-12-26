import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, FormEvent } from "react";
import { Search, SlidersHorizontal, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ICONE } from "@/components/comum/exibicao";
import { FAIXAS_IDADE, PORTES, SEXOS } from "@/domain/rotulos";
import { plural } from "@/domain/texto";
import type { OrganizacaoPublica } from "@/domain/tipos";
import type { ChaveFiltro } from "./estado-vitrine";

interface PropsAbertura {
  totalAnimais?: number;
  totalOrgs?: number;
  busca: string;
  aoBuscar: (busca: string) => void;
}

export function Abertura({ totalAnimais, totalOrgs, busca, aoBuscar }: PropsAbertura) {
  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    aoBuscar(String(new FormData(evento.currentTarget).get("busca") ?? "").trim());
  }
  const titulo = totalAnimais === undefined || totalOrgs === undefined
    ? "Animais de várias organizações em uma vitrine só"
    : `${plural(totalAnimais, "animal", "animais")} de ${plural(totalOrgs, "organização", "organizações")} em uma vitrine só`;
  return (
    <section className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] bg-tinta text-white max-lg:grid-cols-1 [&_:focus-visible]:outline-acao-clara">
      <div className="grid gap-5 self-center py-12 pr-12 pl-[max(1.5rem,calc((100vw-80rem)/2))] max-lg:px-6 max-lg:pt-7 max-lg:pb-8 max-md:px-4">
        <h1 className="text-[clamp(2.125rem,3.9vw,3.375rem)] leading-[1.05] font-extrabold tracking-[-0.03em]">{titulo}</h1>
        <p className="max-w-[44ch] text-lg text-hero-texto">
          ONGs e protetores independentes da região divulgam juntos. Você procura em um lugar e fala direto com quem cuida do animal.
        </p>
        <form role="search" onSubmit={enviar} className="flex max-w-lg gap-2 max-xs:flex-col">
          <div className="relative flex-1 text-tinta">
            <Search className={cn(ICONE, "pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-tinta-3")} aria-hidden />
            {/* A chave recria o campo quando a busca é limpa por outro controle. */}
            <input key={busca} type="search" name="busca" defaultValue={busca} placeholder="Nome, raça ou cidade" aria-label="Buscar por nome, raça ou cidade" className="campo-texto min-h-12 border-transparent pl-10" />
          </div>
          <Button type="submit" variant="primario" className="min-h-12">Buscar</Button>
        </form>
        <Link href="/encontrar" className="inline-flex items-center gap-2 justify-self-start py-1 font-medium text-[#ffc6aa]">
          <Sparkles className={ICONE} aria-hidden />Prefere que a gente sugira? Conte sua rotina
        </Link>
      </div>
      <Image
        src="/hero.jpg"
        alt="Três filhotes sem raça definida sentados em uma rua de terra"
        width={1400}
        height={900}
        loading="eager"
        fetchPriority="high"
        sizes="(max-width: 960px) 100vw, 55vw"
        className="size-full max-h-128 min-h-104 object-cover object-[50%_62%] max-lg:order-first max-lg:h-52 max-lg:min-h-0"
      />
    </section>
  );
}

interface PropsBarraRede {
  orgs: { org: OrganizacaoPublica; total: number }[];
  total: number;
  selecionadas: string[];
  aoAlternar: (orgId: string) => void;
}

const FAIXA_ORG = "col-span-full -mr-2 h-3 rounded-[3px] bg-(--cor-org) transition-[height,margin] duration-200 ease-suave group-hover:-mt-1.5 group-hover:h-4.5 group-aria-pressed:-mt-1.5 group-aria-pressed:h-4.5 max-md:col-span-1 max-md:m-0! max-md:h-8!";

export function BarraRede({ orgs, total, selecionadas, aoAlternar }: PropsBarraRede) {
  return (
    <section aria-label="Animais por organização" className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-8 pt-7 pb-5 max-md:grid-cols-1 max-md:gap-4">
      <p className="max-w-30 leading-tight font-medium text-tinta-2 max-md:flex max-md:max-w-none max-md:items-baseline max-md:gap-2">
        <strong className="block text-[2.5rem] leading-none font-extrabold tracking-[-0.03em] text-tinta">{total}</strong> disponíveis na rede
      </p>
      <div className="flex gap-1 max-md:flex-col max-md:gap-2">
        {orgs.map(({ org, total: doOrg }) => (
          <button
            key={org.id}
            type="button"
            aria-pressed={selecionadas.includes(org.id)}
            onClick={() => aoAlternar(org.id)}
            style={{ "--cor-org": org.cor, flexGrow: doOrg } as CSSProperties}
            className="group grid min-w-46 flex-1 basis-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 rounded-md border-0 bg-transparent pr-2 pb-2 text-left aria-pressed:bg-fundo max-md:min-h-11 max-md:min-w-0 max-md:grid-cols-[0.75rem_2.25rem_minmax(0,1fr)] max-md:p-1"
          >
            <span className={FAIXA_ORG} />
            <strong className="pl-2 text-2xl font-bold tabular-nums max-md:p-0">{doOrg}</strong>
            <span className="leading-tight font-semibold group-aria-pressed:underline group-aria-pressed:underline-offset-[0.2em]">
              {org.nome}<small className="block text-sm font-normal text-tinta-2">{org.cidade}</small>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

export type GrupoFiltro = [ChaveFiltro, string, Record<string, string>];

export const GRUPOS_FIXOS = {
  especie: ["especie", "Espécie", { cao: "Cães", gato: "Gatos" }],
  porte: ["porte", "Porte", PORTES],
  idade: ["idade", "Idade", FAIXAS_IDADE],
  sexo: ["sexo", "Sexo", SEXOS],
  convivio: ["convivio", "Convive bem com", { criancas: "Crianças", caes: "Outros cães", gatos: "Gatos" }],
} satisfies Record<string, GrupoFiltro>;

interface PropsFiltros {
  grupos: GrupoFiltro[];
  marcados: Record<ChaveFiltro, string[]>;
  aberto: boolean;
  mostrarLimpar: boolean;
  aoMarcar: (chave: ChaveFiltro, valor: string, marcado: boolean) => void;
  aoLimpar: () => void;
}

export function PainelFiltros({ grupos, marcados, aberto, mostrarLimpar, aoMarcar, aoLimpar }: PropsFiltros) {
  return (
    <form
      id="filtros"
      aria-label="Filtros"
      onSubmit={(e) => e.preventDefault()}
      className={cn(
        "grid gap-6 self-start",
        "max-lg:grid-cols-[repeat(auto-fit,minmax(10.5rem,1fr))] max-lg:rounded-raio-g max-lg:bg-fundo max-lg:p-4",
        !aberto && "max-lg:hidden",
      )}
    >
      <header className="col-span-full flex min-h-8 items-center justify-between">
        <h2 className="flex items-center gap-2 text-[1.0625rem]"><SlidersHorizontal className={ICONE} aria-hidden />Filtros</h2>
        <button type="button" hidden={!mostrarLimpar} onClick={aoLimpar} className="border-0 bg-transparent p-1 text-[0.9375rem] font-semibold text-acao-escura underline underline-offset-[0.2em]">Limpar</button>
      </header>
      {grupos.map(([chave, titulo, itens]) => (
        <fieldset key={chave}>
          <legend className="mb-1 text-[0.9375rem] font-semibold">{titulo}</legend>
          {Object.entries(itens).map(([valor, rotulo]) => (
            <label key={valor} className="flex min-h-8 cursor-pointer items-center gap-2.5 text-[0.9375rem] text-tinta-2 hover:text-tinta has-checked:text-tinta max-lg:min-h-11">
              <input type="checkbox" name={chave} value={valor} checked={marcados[chave].includes(valor)} onChange={(e) => aoMarcar(chave, valor, e.target.checked)} />
              {rotulo}
            </label>
          ))}
        </fieldset>
      ))}
    </form>
  );
}
