"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Baby, Cat, CircleCheck, Clock, Dog, MapPin, PawPrint, type LucideIcon } from "lucide-react";
import type { Repositorio } from "@/application/portas";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { Carregando, Foto, ICONE, Quadro, SeloOrg, TONS_TEXTO, Vazio, type Tom } from "@/components/comum/exibicao";
import { useAcao, useConsulta } from "@/components/dados/provedor-dados";
import { ENERGIAS, PORTES } from "@/domain/rotulos";
import { diasDesde, plural, resumoAnimal } from "@/domain/texto";
import type { Animal } from "@/domain/tipos";
import { CartaoPublico } from "./cartao-publico";
import { montarPerfil, type DadosPerfil } from "./dados-perfil";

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

async function carregarPerfil(r: Repositorio, id: string): Promise<DadosPerfil | null> {
  const [animal, animais, organizacoes, favoritos] = await Promise.all([r.vitrine.animalPublico(id), r.vitrine.vitrine(), r.vitrine.organizacoes(), r.vitrine.favoritos()]);
  return animal ? montarPerfil(animal, { animais, organizacoes, agora: Date.now() }, favoritos) : null;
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
      <Foto animal={{ ...animal, fotos: animal.fotos.slice(indice, indice + 1) }} preguicosa={false} className="aspect-square max-h-152 w-full rounded-raio-g object-cover" />
      {animal.fotos.length > 1 && (
        <div className="mt-3 flex gap-2">
          {animal.fotos.map((foto, i) => (
            <button key={foto} type="button" aria-label={`Ver foto ${i + 1}`} aria-pressed={i === indice} onClick={() => setAtual(i)} className="overflow-hidden rounded-raio border-2 border-transparent p-0 aria-pressed:border-acao">
              {/* eslint-disable-next-line @next/next/no-img-element -- mesmo motivo de Foto, em exibicao.tsx */}
              <img src={foto} alt="" width={80} height={80} className="size-18 object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Resumo({ animal, org, agora }: Pick<DadosPerfil, "animal" | "org" | "agora">) {
  const dias = diasDesde(animal.cadastradoEm, agora);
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

/** Com `inicial`, o que o servidor leu aparece na hora, e a tela confere com o banco em seguida. */
export function PerfilAnimal({ id, inicial }: { id: string; inicial?: DadosPerfil | null }) {
  const consulta = useConsulta((r) => carregarPerfil(r, id), [id], inicial);
  const agir = useAcao();
  if (consulta.carregando) return <div className="limite"><Carregando /></div>;
  if (consulta.erro) return <div className="limite py-8"><p role="alert" className="text-vermelho">{consulta.erro}</p></div>;
  if (!consulta.dados) return <NaoEstaNaVitrine />;
  const { animal, org, semelhantes, orgPorId, favoritos, agora } = consulta.dados;
  return (
    <div className="limite pt-6 pb-20">
      <Link href="/" className="mb-3 inline-flex min-h-11 items-center gap-2 font-medium text-tinta-2 no-underline hover:text-tinta hover:underline">
        <ArrowLeft className={ICONE} aria-hidden />Todos os animais
      </Link>
      <div className="grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] items-start gap-12 max-lg:grid-cols-1 max-lg:gap-8">
        <Galeria key={animal.id} animal={animal} />
        <Resumo animal={animal} org={org} agora={agora} />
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
              <CartaoPublico key={a.id} agora={agora} animal={a} org={orgPorId[a.orgId]} favorito={favoritos.includes(a.id)} aoFavoritar={(alvo) => agir((r) => r.vitrine.alternarFavorito(alvo.id))} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
