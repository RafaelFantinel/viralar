"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Baby, Cat, CircleCheck, Clock, Dog, MapPin, PawPrint, type LucideIcon } from "lucide-react";
import type { Repositorio } from "@/application/portas";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { Carregando, Foto, ICONE, Quadro, SeloOrg, TONS_TEXTO, Vazio, type Tom } from "@/components/comum/exibicao";
import { useAcao, useConsulta } from "@/components/dados/provedor-dados";
import { useTituloDaPagina } from "@/components/comum/titulo";
import { MARCA } from "@/domain/marca";
import { ENERGIAS, PORTES } from "@/domain/rotulos";
import { diasDesde, plural, resumoAnimal } from "@/domain/texto";
import type { Animal, OrganizacaoPublica } from "@/domain/tipos";
import { CartaoPublico } from "./cartao-publico";

const MAXIMO_SEMELHANTES = 4;

export function NaoEstaNaVitrine() {
  return (
    <div className="limite pt-6 pb-20">
      <Vazio
        principal
        icone={PawPrint}
        titulo="Este animal não está mais na vitrine"
        texto="Ele pode ter sido adotado, reservado ou estar em tratamento. Outros ainda esperam por uma casa."
        acao={<Link className={buttonVariants({ variant: "primario" })} href="/">Ver animais disponíveis</Link>}
      />
    </div>
  );
}

interface DadosPerfil {
  animal: Animal;
  org: OrganizacaoPublica;
  semelhantes: Animal[];
  orgPorId: Record<string, OrganizacaoPublica>;
  favoritos: string[];
}

/** Mesma espécie, energia mais próxima primeiro e, no empate, quem espera há mais tempo. */
function escolherSemelhantes(animal: Animal, vitrine: Animal[]) {
  return vitrine
    .filter((a) => a.id !== animal.id && a.especie === animal.especie)
    .sort((a, b) => Math.abs(a.energia - animal.energia) - Math.abs(b.energia - animal.energia) || a.cadastradoEm - b.cadastradoEm)
    .slice(0, MAXIMO_SEMELHANTES);
}

async function carregarPerfil(r: Repositorio, id: string): Promise<DadosPerfil | null> {
  const animal = await r.vitrine.animalPublico(id);
  if (!animal) return null;
  const [vitrine, organizacoes, favoritos] = await Promise.all([r.vitrine.vitrine(), r.vitrine.organizacoes(), r.vitrine.favoritos()]);
  const orgPorId = Object.fromEntries(organizacoes.map((o) => [o.id, o]));
  return { animal, org: orgPorId[animal.orgId], semelhantes: escolherSemelhantes(animal, vitrine), orgPorId, favoritos };
}

const CONVIVIO: [keyof Pick<Animal, "criancas" | "caes" | "gatos">, string, LucideIcon][] = [["criancas", "crianças", Baby], ["caes", "cães", Dog], ["gatos", "gatos", Cat]];

function Convivencia({ animal }: { animal: Animal }) {
  return (
    <ul className="grid gap-2.5">
      {CONVIVIO.map(([campo, quem, Icone]) => {
        const valor = animal[campo];
        const [texto, tom]: [string, Tom] = valor === null ? ["Ainda não testado com", "cinza"] : valor ? ["Convive com", "verde"] : ["Não convive com", "vermelho"];
        return <li key={campo} className="flex items-center gap-3"><Quadro tom={tom}><Icone className={ICONE} aria-hidden /></Quadro>{texto} {quem}</li>;
      })}
    </ul>
  );
}

function Saude({ animal }: { animal: Animal }) {
  const itens: [boolean, string, string][] = [
    [animal.castrado, animal.sexo === "F" ? "Castrada" : "Castrado", "Castração combinada para quando tiver idade"],
    [animal.vacinado, "Vacinas em dia", "Vacinas em andamento"],
    [animal.vermifugado, animal.sexo === "F" ? "Vermifugada" : "Vermifugado", "Vermífugo pendente"],
  ];
  return (
    <ul className="grid gap-2">
      {itens.map(([ok, sim, nao]) => (
        <li key={sim} className="flex gap-2">
          {ok ? <CircleCheck className={cn(ICONE, "mt-[0.2em]", TONS_TEXTO.verde)} aria-hidden /> : <Clock className={cn(ICONE, "mt-[0.2em]", TONS_TEXTO.ambar)} aria-hidden />}
          {ok ? sim : nao}
        </li>
      ))}
    </ul>
  );
}

function Galeria({ animal }: { animal: Animal }) {
  const [atual, setAtual] = useState(0);
  const indice = atual < animal.fotos.length ? atual : 0;
  return (
    <div>
      <Foto animal={{ ...animal, fotos: animal.fotos.slice(indice, indice + 1) }} preguicosa={false} tamanhos="(max-width: 960px) 100vw, 640px" className="aspect-square max-h-152 w-full rounded-raio-g object-cover" />
      {animal.fotos.length > 1 && (
        <div className="mt-3 flex gap-2">
          {animal.fotos.map((foto, i) => (
            <button key={foto} type="button" aria-label={`Ver foto ${i + 1}`} aria-pressed={i === indice} onClick={() => setAtual(i)} className="overflow-hidden rounded-raio border-2 border-transparent p-0 aria-pressed:border-acao">
              {foto.startsWith("data:")
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={foto} alt="" width={80} height={80} className="size-18 object-cover" />
                : <Image src={foto} alt="" width={80} height={80} className="size-18 object-cover" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Resumo({ animal, org }: { animal: Animal; org: OrganizacaoPublica }) {
  const dias = diasDesde(animal.cadastradoEm);
  const rotina = [
    ["Energia", ENERGIAS[animal.energia]],
    ["Sozinho por dia", `até ${animal.horasSozinho} horas`],
    ["Espaço", animal.precisaQuintal ? "precisa de quintal" : "vive bem em apartamento"],
    ["Tutor", animal.experiencia ? "com experiência" : "pode ser a primeira vez"],
  ];
  return (
    <div>
      <h1 className="text-5xl leading-none tracking-[-0.03em] max-md:text-[2.5rem]">{animal.nome}</h1>
      <p className="mt-3 text-lg">{resumoAnimal(animal)}. {animal.raca}, porte {PORTES[animal.porte].toLowerCase()}.</p>
      <p className="mt-2 flex flex-wrap items-center gap-[0.4rem] text-tinta-2">
        <MapPin className={ICONE} aria-hidden />{org.cidade}, {org.uf}
        <span className="ml-3 inline-flex items-center gap-[0.4rem]"><Clock className={ICONE} aria-hidden />{dias ? `Espera há ${plural(dias, "dia", "dias")}` : "Chegou hoje"}</span>
      </p>
      <dl className="my-7 border-t border-linha">
        {rotina.map(([termo, valor]) => (
          <div key={termo} className="flex justify-between gap-4 border-b border-linha py-3"><dt className="text-tinta-2">{termo}</dt><dd className="text-right font-semibold">{valor}</dd></div>
        ))}
      </dl>
      <Link className={buttonVariants({ variant: "primario", className: "min-h-13 w-full text-[1.0625rem]" })} href={`/animais/${animal.id}/interesse`}>Quero adotar {animal.nome}</Link>
      <div className="mt-7 flex gap-4">
        <SeloOrg org={org} />
        <div>
          <strong>{org.nome}</strong>
          <p className="mt-0.5 mb-1.5 text-[0.9375rem] text-tinta-2">{org.tipo === "ong" ? "ONG" : "Protetor independente"} em {org.cidade}. {org.sobre}</p>
          <Link href={`/?org=${org.id}`}>Ver animais desta organização</Link>
        </div>
      </div>
    </div>
  );
}

export function PerfilAnimal({ id }: { id: string }) {
  const consulta = useConsulta((r) => carregarPerfil(r, id), [id]);
  const agir = useAcao();
  useTituloDaPagina(consulta.dados ? `${consulta.dados.animal.nome} para adoção | ${MARCA}` : undefined);
  if (consulta.carregando) return <div className="limite"><Carregando /></div>;
  if (consulta.erro) return <div className="limite py-8"><p role="alert" className="text-vermelho">{consulta.erro}</p></div>;
  if (!consulta.dados) return <NaoEstaNaVitrine />;
  const { animal, org, semelhantes, orgPorId, favoritos } = consulta.dados;
  return (
    <div className="limite pt-6 pb-20">
      <Link href="/" className="mb-3 inline-flex min-h-11 items-center gap-2 font-medium text-tinta-2 no-underline hover:text-tinta hover:underline">
        <ArrowLeft className={ICONE} aria-hidden />Todos os animais
      </Link>
      <div className="grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] items-start gap-12 max-lg:grid-cols-1 max-lg:gap-8">
        <Galeria key={animal.id} animal={animal} />
        <Resumo animal={animal} org={org} />
      </div>
      <div className="mt-14 grid grid-cols-[1.4fr_1fr_1fr] gap-12 max-lg:grid-cols-1 max-lg:gap-8">
        <section><h2 className="mb-3.5">A história</h2><p className="max-w-[60ch] text-[1.0625rem]">{animal.historia}</p></section>
        <section><h2 className="mb-3.5">Convivência</h2><Convivencia animal={animal} /></section>
        <section><h2 className="mb-3.5">Saúde</h2><Saude animal={animal} /></section>
      </div>
      {semelhantes.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-3.5">Ritmo parecido, também esperando</h2>
          <div className="grid grid-cols-4 gap-6 max-lg:grid-cols-2 max-xs:grid-cols-1">
            {semelhantes.map((a) => (
              <CartaoPublico key={a.id} animal={a} org={orgPorId[a.orgId]} favorito={favoritos.includes(a.id)} aoFavoritar={(alvo) => agir((r) => r.vitrine.alternarFavorito(alvo.id))} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

/** Lê o id da rota. Precisa de <Suspense> acima, porque o id só é conhecido no navegador. */
export function PerfilPelaRota() {
  const { id } = useParams<{ id: string }>();
  return <PerfilAnimal id={id} />;
}
