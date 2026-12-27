import Link from "next/link";
import type { ReactNode } from "react";
import { Clock, Heart, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { Foto, ICONE, NomeOrg } from "@/components/comum/exibicao";
import { PORTES } from "@/domain/rotulos";
import { diasDesde, resumoAnimal } from "@/domain/texto";
import type { Animal, OrganizacaoPublica } from "@/domain/tipos";

const DIAS_ESPERA_LONGA = 90;
const DIAS_POR_MES = 30;

interface PropsCartao {
  animal: Animal;
  org: OrganizacaoPublica;
  favorito: boolean;
  aoFavoritar: (animal: Animal) => void;
  extra?: ReactNode;
  /** Momento da leitura; sem ele, vale o relógio do navegador. */
  agora?: number;
}

export function CartaoPublico({ animal, org, favorito, aoFavoritar, extra, agora }: PropsCartao) {
  const espera = diasDesde(animal.cadastradoEm, agora);
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-raio-g border border-linha bg-papel transition-[box-shadow,border-color] duration-200 hover:border-linha-media hover:shadow-sombra has-[h3_a:focus-visible]:outline-3 has-[h3_a:focus-visible]:outline-offset-2 has-[h3_a:focus-visible]:outline-foco">
      <div className="relative aspect-square overflow-hidden bg-cinza-suave">
        <Foto animal={animal} className="size-full object-cover transition-[scale] duration-500 ease-suave group-hover:scale-[1.035]" />
        {espera > DIAS_ESPERA_LONGA && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-[0.35rem] rounded-full bg-papel px-2.5 py-1 text-[0.8125rem] font-semibold">
            <Clock className={ICONE} aria-hidden />Espera há {Math.floor(espera / DIAS_POR_MES)} meses
          </span>
        )}
      </div>
      <button
        type="button"
        className="absolute top-2.5 right-2.5 z-[1] grid size-11 place-items-center rounded-full border-0 bg-papel hover:text-acao aria-pressed:text-acao"
        aria-pressed={favorito}
        aria-label={`Favoritar ${animal.nome}`}
        onClick={() => aoFavoritar(animal)}
      >
        <Heart className={cn(ICONE, favorito && "fill-current")} aria-hidden />
      </button>
      <div className="flex flex-1 flex-col gap-0.5 p-4 text-[0.9375rem]">
        <h3 className="text-xl">
          <Link href={`/animais/${animal.id}`} className="text-inherit no-underline outline-0 after:absolute after:inset-0 after:content-['']">{animal.nome}</Link>
        </h3>
        <p>{resumoAnimal(animal)}</p>
        <p className="text-tinta-2">{animal.raca}, porte {PORTES[animal.porte].toLowerCase()}</p>
        {extra}
        <footer className="mt-auto flex flex-wrap justify-between gap-x-3 gap-y-1 pt-3.5 text-sm text-tinta-2">
          <NomeOrg org={org} />
          <span className="inline-flex items-center gap-[0.3rem]"><MapPin className={ICONE} aria-hidden />{org.cidade}</span>
        </footer>
      </div>
    </article>
  );
}
