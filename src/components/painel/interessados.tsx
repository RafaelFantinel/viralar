"use client";

import Link from "next/link";
import { useId, useState, type DragEvent } from "react";
import { Clock, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { EtiquetaNota, Foto, ICONE, Vazio } from "@/components/comum/exibicao";
import { SELETOR } from "@/components/comum/formulario";
import { estaAberta, ETAPAS } from "@/domain/rotulos";
import { tempoAtras } from "@/domain/texto";
import type { Animal, Etapa, Solicitacao } from "@/domain/tipos";
import { Cabecalho, ComDados, compatibilidade, SELETOR_COMPACTO, useDadosPainel, type DadosPainel } from "./comum";
import { useMudarEtapa } from "./etapas";

const OPCOES_CARTAO: Record<Etapa, string> = { nova: "Nova", analise: "Em análise", visita: "Visita", adotada: "Registrar adoção", encerrada: "Encerrar" };

interface PropsCartao {
  solicitacao: Solicitacao;
  animal: Animal;
  nota: number;
  aoMudar: (etapa: Etapa) => void;
  aoArrastar: (id: string | null) => void;
}

function CartaoSolicitacao({ solicitacao: s, animal, nota, aoMudar, aoArrastar }: PropsCartao) {
  const id = useId();
  const aberta = estaAberta(s.etapa);
  return (
    <li
      draggable={aberta}
      onDragStart={(e) => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", s.id); aoArrastar(s.id); }}
      onDragEnd={() => aoArrastar(null)}
      className={cn("rounded-raio border border-linha bg-papel p-3.5 hover:border-linha-forte", aberta && "cursor-grab")}
    >
      <div className="mb-2.5 flex items-center gap-2.5">
        <Foto animal={animal} tamanhos="44px" className="size-11 flex-none rounded-raio object-cover" />
        <div>
          <Link href={`/painel/interessados/${s.id}`} className="block leading-tight font-semibold text-inherit no-underline hover:underline">{s.nome}</Link>
          <small className="text-sm text-tinta-2">quer adotar {animal.nome}</small>
        </div>
      </div>
      {aberta && <EtiquetaNota nota={nota} />}
      {s.motivo && <p className="text-sm text-tinta-2">{s.motivo}</p>}
      <footer className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-tinta-2">
        <span className="inline-flex items-center gap-[0.3rem] whitespace-nowrap"><Clock className={ICONE} aria-hidden />{tempoAtras(s.criadaEm)}</span>
        {aberta && (
          <>
            <label className="sr-only" htmlFor={id}>Etapa de {s.nome}</label>
            <select id={id} className={cn(SELETOR_COMPACTO, "flex-[1_1_100%] text-sm text-tinta")} value={s.etapa} onChange={(e) => aoMudar(e.target.value as Etapa)}>
              {Object.entries(OPCOES_CARTAO).map(([valor, rotulo]) => <option key={valor} value={valor}>{rotulo}</option>)}
            </select>
          </>
        )}
      </footer>
    </li>
  );
}

function ConteudoInteressados({ dados }: { dados: DadosPainel }) {
  const [animalFiltrado, setAnimalFiltrado] = useState("");
  const [arrastada, setArrastada] = useState<string | null>(null);
  const [alvo, setAlvo] = useState<Etapa | null>(null);
  const { solicitacoes: todas, animais, organizacoes } = dados;
  const { mudar, dialogos } = useMudarEtapa(todas);
  const animalDe = (s: Solicitacao) => animais.find((a) => a.id === s.animalId)!;
  const lista = todas.filter((s) => !animalFiltrado || s.animalId === animalFiltrado).sort((a, b) => b.criadaEm - a.criadaEm);
  const animaisComPedido = animais.filter((a) => todas.some((s) => s.animalId === a.id));

  function soltar(e: DragEvent<HTMLElement>, etapa: Etapa) {
    e.preventDefault();
    setAlvo(null);
    const solicitacao = todas.find((s) => s.id === arrastada);
    setArrastada(null);
    if (solicitacao) mudar(solicitacao, animalDe(solicitacao), etapa);
  }

  const filtro = todas.length > 0 && (
    <select aria-label="Filtrar por animal" className={cn(SELETOR, "w-auto")} value={animalFiltrado} onChange={(e) => setAnimalFiltrado(e.target.value)}>
      <option value="">Todos os animais</option>
      {animaisComPedido.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
    </select>
  );

  return (
    <>
      <Cabecalho titulo="Interessados" texto="Só a sua organização vê estes dados. Arraste entre colunas ou use o seletor do cartão." acoes={filtro} />
      {todas.length ? (
        <div className="grid grid-cols-[repeat(5,minmax(13rem,1fr))] gap-3 overflow-x-auto pb-4 max-md:grid-cols-1">
          {(Object.entries(ETAPAS) as [Etapa, string][]).map(([etapa, titulo]) => {
            const itens = lista.filter((s) => s.etapa === etapa);
            return (
              <section
                key={etapa}
                aria-label={titulo}
                onDragOver={(e) => { if (arrastada) { e.preventDefault(); setAlvo(etapa); } }}
                onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setAlvo(null); }}
                onDrop={(e) => soltar(e, etapa)}
                className={cn("min-h-72 rounded-raio-g p-3 transition-colors duration-150 max-md:min-h-0", alvo === etapa ? "bg-[#fbdccd]" : "bg-[#e8ecf2]")}
              >
                <h2 className="flex justify-between px-1 pt-1 pb-3 text-[0.9375rem]">{titulo}<span className="text-tinta-2 tabular-nums">{itens.length}</span></h2>
                <ul className="grid grid-cols-[minmax(0,1fr)] gap-2.5">
                  {itens.map((s) => {
                    const animal = animalDe(s);
                    return (
                      <CartaoSolicitacao
                        key={s.id}
                        solicitacao={s}
                        animal={animal}
                        nota={compatibilidade(s.perfil, animal, organizacoes).nota}
                        aoMudar={(nova) => mudar(s, animal, nova)}
                        aoArrastar={setArrastada}
                      />
                    );
                  })}
                </ul>
                {!itens.length && <p className="px-2 py-6 text-center text-[0.9375rem] text-tinta-2">Ninguém nesta etapa</p>}
              </section>
            );
          })}
        </div>
      ) : (
        <Vazio icone={Users} titulo="Nenhum interessado ainda" texto="Quando alguém preencher o formulário de um animal seu na vitrine, aparece aqui." acao={<Link className={buttonVariants()} href="/painel/animais">Ver meus animais</Link>} />
      )}
      {dialogos}
    </>
  );
}

export function Interessados() {
  return <ComDados consulta={useDadosPainel()}>{(dados) => <ConteudoInteressados dados={dados} />}</ComDados>;
}
