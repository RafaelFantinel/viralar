"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ChevronDown, Sparkles, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { Carregando, Etiqueta, EtiquetaNota, Foto, ICONE, ListaCriterios, Vazio } from "@/components/comum/exibicao";
import { COMPATIBILIDADE_ALTA } from "@/domain/compatibilidade";
import { cruzarComInteressados, type Cruzamento } from "@/domain/sugestoes";
import { plural } from "@/domain/texto";
import type { Animal } from "@/domain/tipos";
import { BLOCO, Cabecalho, ComDados, TOPO_BLOCO, useDadosPainel, type DadosPainel } from "./comum";

const TEXTO = "Cruza seus animais disponíveis com quem procura a mesma espécie, mesmo que a pessoa tenha pedido outro animal.";

/** O animal escolhido pode vir do endereço (atalho "Quem combina" da ficha); um novo atalho substitui a escolha. */
function useEscolhido() {
  const doEndereco = useSearchParams().get("animal") ?? "";
  const [escolhido, setEscolhido] = useState(doEndereco);
  const [vista, setVista] = useState(doEndereco);
  if (doEndereco !== vista) {
    setVista(doEndereco);
    setEscolhido(doEndereco);
  }
  return [escolhido, setEscolhido] as const;
}

function Pares({ atual, animais }: { atual: Cruzamento; animais: Animal[] }) {
  if (!atual.pares.length) return <p className="text-tinta-2">Nenhum interessado em aberto para este animal. Quem pediu outro só aparece aqui se aceitou ser considerado para mais animais.</p>;
  const melhor = atual.pares[0].nota;
  return (
    <ol className="[&>li+li]:border-t [&>li+li]:border-linha">
      {atual.pares.map(({ solicitacao: s, nota, criterios, impedimentos }) => {
        const pedido = animais.find((a) => a.id === s.animalId)!;
        return (
          <li key={s.id}>
            <details open={nota === melhor} className="group/par">
              <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3 py-3.5 [&::-webkit-details-marker]:hidden">
                <span className="mr-auto"><strong>{s.nome}</strong><small className="block text-sm text-tinta-2">{pedido.id === atual.animal.id ? "Pediu este animal" : `Pediu ${pedido.nome}`}</small></span>
                {impedimentos.length > 0 && <Etiqueta tom="vermelho"><TriangleAlert className={ICONE} aria-hidden />Impedimento</Etiqueta>}
                <EtiquetaNota nota={nota} />
                <ChevronDown className={cn(ICONE, "transition-[rotate] duration-200 group-open/par:rotate-180")} aria-hidden />
              </summary>
              <div className="pt-1 pb-5">
                <ListaCriterios criterios={criterios} />
                <Link className={cn(buttonVariants(), "mt-4")} href={`/painel/interessados/${s.id}`}>Abrir solicitação</Link>
              </div>
            </details>
          </li>
        );
      })}
    </ol>
  );
}

function ConteudoCompatibilidade({ dados }: { dados: DadosPainel }) {
  const [escolhido, setEscolhido] = useEscolhido();
  const cruzamento = cruzarComInteressados(dados.animais, dados.solicitacoes, dados.organizacoes);
  if (!cruzamento.length || !cruzamento[0].pares.length) {
    return (
      <>
        <Cabecalho titulo="Compatibilidade" texto={TEXTO} />
        <Vazio icone={Sparkles} titulo="Ainda não há o que cruzar" texto="É preciso ter pelo menos um animal disponível e um interessado em aberto." acao={<Link className={buttonVariants()} href="/painel/animais">Ver meus animais</Link>} />
      </>
    );
  }
  const atual = cruzamento.find((c) => c.animal.id === escolhido) ?? cruzamento[0];
  return (
    <>
      <Cabecalho titulo="Compatibilidade" texto={TEXTO} />
      <div className="grid grid-cols-[20rem_minmax(0,1fr)] items-start gap-5 max-xl:grid-cols-1">
        <section className={cn(BLOCO, "px-3")}>
          <h2 className="mb-4 px-2 text-[1.0625rem]">{plural(cruzamento.length, "animal disponível", "animais disponíveis")}</h2>
          <ul className="max-xl:max-h-72 max-xl:overflow-y-auto">
            {cruzamento.map(({ animal, pares }) => (
              <li key={animal.id}>
                <button
                  type="button"
                  aria-pressed={animal.id === atual.animal.id}
                  onClick={() => setEscolhido(animal.id)}
                  className="flex w-full items-center gap-3 rounded-raio border-0 bg-transparent p-2 text-left hover:bg-fundo aria-pressed:bg-acao-suave"
                >
                  <Foto animal={animal} tamanhos="44px" className="size-11 flex-none rounded-raio object-cover" />
                  <span>
                    <strong>{animal.nome}</strong>
                    <small className="block text-sm text-tinta-2">{!pares.length ? "Ninguém procura esta espécie" : plural(pares.filter((p) => p.nota >= COMPATIBILIDADE_ALTA).length, "combinação alta", "combinações altas")}</small>
                  </span>
                  <span className="ml-auto font-bold tabular-nums">{pares.length > 0 && `${pares[0].nota}%`}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
        <section className={BLOCO}>
          <header className={TOPO_BLOCO}><h2>Quem combina com {atual.animal.nome}</h2><Link href={`/painel/animais/${atual.animal.id}`}>Ver ficha</Link></header>
          <Pares key={atual.animal.id} atual={atual} animais={dados.animais} />
        </section>
      </div>
    </>
  );
}

function CompatibilidadeComDados() {
  return <ComDados consulta={useDadosPainel()}>{(dados) => <ConteudoCompatibilidade dados={dados} />}</ComDados>;
}

export function Compatibilidade() {
  return <Suspense fallback={<Carregando />}><CompatibilidadeComDados /></Suspense>;
}
