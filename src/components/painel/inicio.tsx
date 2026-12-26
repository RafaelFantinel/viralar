"use client";

import Link from "next/link";
import { CircleCheck, Clock, House, Plus, Users, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { EtiquetaNota, ICONE, Quadro, type Tom } from "@/components/comum/exibicao";
import { DIAS_ESPERA_LONGA, pendenciasDoInicio, type Pendencia } from "@/domain/pendencias";
import { estaAberta, STATUS } from "@/domain/rotulos";
import { plural, tempoAtras } from "@/domain/texto";
import type { Animal, Organizacao, StatusManual } from "@/domain/tipos";
import { estaNaVitrine } from "@/domain/visibilidade";
import {
  BLOCO, Cabecalho, ComDados, compatibilidade, LINHAS, ListaMovimentos, Miniatura, TITULO_BLOCO, TOPO_BLOCO, useDadosPainel, useOrg, type DadosPainel,
} from "./comum";

const RECENTES = 5;
const ULTIMOS_MOVIMENTOS = 6;
const CORES_STATUS: Record<StatusManual, string> = { disponivel: "bg-cheio-verde", reservado: "bg-cheio-azul", tratamento: "bg-cheio-ambar", indisponivel: "bg-cheio-cinza" };

type LinhaPendencia = [LucideIcon, Tom, string, string, string, string];

function descrever(p: Pendencia): LinhaPendencia {
  if (p.tipo === "sem-resposta") {
    return [Users, "vermelho", `${plural(p.quantidade, "interessado aguarda", "interessados aguardam")} a primeira resposta`, `Mais antigo chegou ${tempoAtras(p.maisAntiga)}`, "/painel/interessados", "Analisar"];
  }
  if (p.tipo === "lar-vencendo") {
    return [House, "ambar", `Lar de ${p.lar.nome} termina em ${plural(p.dias, "dia", "dias")}`, `${plural(p.ocupantes, "animal precisa", "animais precisam")} de outro lugar`, "/painel/lares", "Realocar"];
  }
  return [Clock, "azul", `${plural(p.animais.length, "animal espera", "animais esperam")} há mais de ${DIAS_ESPERA_LONGA} dias sem interessados`, p.animais.map((a) => a.nome).join(", "), "/painel/compatibilidade", "Ver compatíveis"];
}

function Pendencias({ itens }: { itens: Pendencia[] }) {
  if (!itens.length) return <p className="flex items-center gap-2 font-semibold text-verde"><CircleCheck className={ICONE} aria-hidden />Nada pendente por aqui.</p>;
  return (
    <ul className="rounded-raio-g border border-linha bg-papel [&>li+li]:border-t [&>li+li]:border-linha">
      {itens.map((p) => {
        const [Icone, tom, titulo, texto, href, acao] = descrever(p);
        return (
          <li key={titulo} className="flex items-center gap-4 px-5 py-4 max-md:flex-wrap">
            <Quadro tom={tom}><Icone className={ICONE} aria-hidden /></Quadro>
            <div className="max-md:flex-1"><strong>{titulo}</strong><p className="text-[0.9375rem] text-tinta-2">{texto}</p></div>
            <Link className={cn(buttonVariants(), "ml-auto flex-none max-md:w-full")} href={href}>{acao}</Link>
          </li>
        );
      })}
    </ul>
  );
}

function Situacao({ animais, naRede }: { animais: Animal[]; naRede: number }) {
  const noAbrigo = animais.filter((a) => a.status !== "adotado");
  const status = Object.keys(CORES_STATUS) as StatusManual[];
  const contar = (s: StatusManual) => noAbrigo.filter((a) => a.status === s).length;
  return (
    <section className={BLOCO}>
      <h2 className={TITULO_BLOCO}>{plural(noAbrigo.length, "animal", "animais")} sob cuidado</h2>
      <div className="flex h-3 gap-0.5 overflow-hidden rounded" aria-hidden>
        {status.map((s) => contar(s) > 0 && <span key={s} className={CORES_STATUS[s]} style={{ flexGrow: contar(s) }} />)}
      </div>
      <ul className="my-3 grid grid-cols-2 gap-x-6">
        {status.map((s) => (
          <li key={s}>
            <Link href={`/painel/animais?status=${s}`} className="flex min-h-9 items-center gap-2 text-[0.9375rem] text-inherit no-underline hover:underline">
              <span className={cn("size-2.5 rounded-full", CORES_STATUS[s])} />{STATUS[s]}<strong className="ml-auto tabular-nums">{contar(s)}</strong>
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-sm text-tinta-2">{plural(animais.filter(estaNaVitrine).length, "está", "estão")} na vitrine pública, de {naRede} em toda a rede.</p>
    </section>
  );
}

function PrimeirosPassos({ org }: { org: Organizacao }) {
  const passos = [
    ["Cadastre o primeiro animal", "Foto, idade e convivência já bastam. Ele entra na vitrine se o status for Disponível e o compartilhamento for Vitrine.", "/painel/animais/novo", "Cadastrar animal", true],
    ["Inclua os lares temporários", "Você passa a ver vagas livres e recebe aviso quando um lar está perto do fim do prazo.", "/painel/lares", "Abrir lares", false],
    ["Veja quem está na rede", "Animais compartilhados por outras organizações podem precisar de um lar que você conhece.", "/painel/rede", "Abrir rede", false],
  ] as const;
  return (
    <>
      <Cabecalho titulo={`Boas-vindas, ${org.nome}`} texto="Seu ambiente está pronto e vazio. Comece por aqui." />
      <ol className="grid gap-px overflow-hidden rounded-raio-g border border-linha bg-linha">
        {passos.map(([titulo, texto, href, acao, primario]) => (
          <li key={titulo} className="bg-papel p-6">
            <h2>{titulo}</h2>
            <p className="mt-1.5 mb-4 max-w-[64ch] text-tinta-2">{texto}</p>
            <Link className={buttonVariants({ variant: primario ? "primario" : "padrao" })} href={href}>{primario && <Plus aria-hidden />}{acao}</Link>
          </li>
        ))}
      </ol>
    </>
  );
}

function ConteudoInicio({ dados }: { dados: DadosPainel }) {
  const org = useOrg();
  const { animais, solicitacoes, lares, movimentacoes, organizacoes, vitrine } = dados;
  if (!animais.length) return <PrimeirosPassos org={org} />;
  const recentes = solicitacoes.filter((s) => estaAberta(s.etapa)).sort((a, b) => b.criadaEm - a.criadaEm).slice(0, RECENTES);
  const movimentos = [...movimentacoes].sort((a, b) => b.data - a.data).slice(0, ULTIMOS_MOVIMENTOS);
  return (
    <>
      <Cabecalho titulo="Início" texto="O que precisa de você hoje." acoes={<Link className={buttonVariants({ variant: "primario" })} href="/painel/animais/novo"><Plus aria-hidden />Cadastrar animal</Link>} />
      <Pendencias itens={pendenciasDoInicio({ animais, solicitacoes, lares })} />
      <div className="mt-5 grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] items-start gap-5 max-xl:grid-cols-1">
        <section className={BLOCO}>
          <header className={TOPO_BLOCO}><h2>Interessados recentes</h2><Link href="/painel/interessados">Ver todos</Link></header>
          {recentes.length ? (
            <ul className={LINHAS}>
              {recentes.map((s) => {
                const animal = animais.find((a) => a.id === s.animalId)!;
                return (
                  <li key={s.id}>
                    <Miniatura animal={animal} linha2={`${s.nome}, ${tempoAtras(s.criadaEm)}`} destino={`/painel/interessados/${s.id}`} />
                    <EtiquetaNota nota={compatibilidade(s.perfil, animal, organizacoes).nota} />
                  </li>
                );
              })}
            </ul>
          ) : <p className="text-tinta-2">Ninguém em análise no momento.</p>}
        </section>
        <div className="grid content-start gap-5">
          <Situacao animais={animais} naRede={vitrine.length} />
          <section className={BLOCO}>
            <header className={TOPO_BLOCO}><h2>Últimas movimentações</h2><Link href="/painel/movimentacoes">Ver histórico</Link></header>
            <ListaMovimentos lista={movimentos} animais={animais} compacta />
          </section>
        </div>
      </div>
    </>
  );
}

export function Inicio() {
  return <ComDados consulta={useDadosPainel()}>{(dados) => <ConteudoInicio dados={dados} />}</ComDados>;
}
