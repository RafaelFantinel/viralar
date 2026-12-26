"use client";

import Link from "next/link";
import { useLayoutEffect, useState } from "react";
import { Network } from "lucide-react";
import type { Repositorio } from "@/application/portas";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Etiqueta, EtiquetaStatus, Foto, ICONE, NomeOrg, SeloOrg, Vazio } from "@/components/comum/exibicao";
import { SELETOR } from "@/components/comum/formulario";
import { useConsulta } from "@/components/dados/provedor-dados";
import { filtrarAnimais } from "@/domain/filtros";
import { plural, resumoAnimal } from "@/domain/texto";
import type { Animal, OrganizacaoPublica } from "@/domain/tipos";
import { DialogoAjuda } from "./ajuda";
import { BLOCO, Cabecalho, ComDados, FILTROS_LINHA, MOSAICO, TOPO_BLOCO, useOrg } from "./comum";

interface DadosRede { daRede: Animal[]; meus: Animal[]; organizacoes: OrganizacaoPublica[]; vitrine: Animal[] }

const carregarRede = async (r: Repositorio): Promise<DadosRede> => {
  const [daRede, meus, organizacoes, vitrine] = await Promise.all([r.rede.animaisDaRede(), r.animais.meusAnimais(), r.vitrine.organizacoes(), r.vitrine.vitrine()]);
  return { daRede, meus, organizacoes, vitrine };
};

const soNaRede = (a: Animal) => a.nivel === "rede" && a.status !== "adotado";

function VitrineIntegrada({ dados, org }: { dados: DadosRede; org: OrganizacaoPublica }) {
  const { organizacoes, vitrine } = dados;
  const naVitrine = (o: OrganizacaoPublica) => vitrine.filter((a) => a.orgId === o.id).length;
  return (
    <section className={BLOCO}>
      <header className={TOPO_BLOCO}><h2>{vitrine.length} animais na vitrine integrada</h2><Link href="/">Abrir vitrine</Link></header>
      <div className="flex h-3 gap-0.5 overflow-hidden rounded" aria-hidden>
        {organizacoes.map((o) => naVitrine(o) > 0 && <span key={o.id} style={{ flexGrow: naVitrine(o), background: o.cor }} />)}
      </div>
      <ul className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(16rem,1fr))] gap-x-8 gap-y-4">
        {organizacoes.map((o) => {
          const proprios = o.id === org.id ? dados.meus : dados.daRede;
          const rede = proprios.filter((a) => a.orgId === o.id && soNaRede(a)).length;
          return (
            <li key={o.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1">
              <SeloOrg org={o} />
              <div><strong>{o.nome}{o.id === org.id && " (você)"}</strong><small className="block text-sm text-tinta-2">{o.cidade}, {o.uf}</small></div>
              <p className="col-start-2 text-[0.9375rem]"><strong className="tabular-nums">{naVitrine(o)}</strong> na vitrine{rede > 0 && `, ${rede} só na rede`}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function CartaoParceiro({ animal, dona, aoAjudar }: { animal: Animal; dona: OrganizacaoPublica; aoAjudar: () => void }) {
  const endereco = `/painel/animais/${animal.id}`;
  return (
    <article className="relative flex flex-col overflow-hidden rounded-raio-g border border-linha bg-papel hover:border-linha-forte">
      <Link href={endereco} tabIndex={-1} aria-hidden><Foto animal={animal} className="aspect-[4/3] w-full object-cover object-[50%_10%]" /></Link>
      {animal.nivel === "rede"
        ? <Etiqueta tom="azul" className="absolute top-3 left-3"><Network className={ICONE} aria-hidden />Só na rede</Etiqueta>
        : <EtiquetaStatus status={animal.status} className="absolute top-3 left-3" />}
      <div className="flex flex-1 flex-col p-4 text-[0.9375rem]">
        <h3 className="text-[1.125rem]"><Link href={endereco} className="text-inherit no-underline hover:underline">{animal.nome}</Link></h3>
        <p>{resumoAnimal(animal)}</p>
        <p className="mt-2 text-sm"><NomeOrg org={dona} /></p>
        <Button className="mt-4 w-full" onClick={aoAjudar}>Oferecer ajuda</Button>
      </div>
    </article>
  );
}

function ConteudoRede({ dados }: { dados: DadosRede }) {
  const org = useOrg();
  const [filtros, setFiltros] = useState({ org: "", nivel: "" });
  const [ajudando, setAjudando] = useState<Animal | null>(null);
  useLayoutEffect(() => () => setAjudando(null), []);
  const orgPorId = Object.fromEntries(dados.organizacoes.map((o) => [o.id, o]));
  const parceiras = dados.organizacoes.filter((o) => o.id !== org.id);
  // Quem está só na rede vem primeiro: são os casos em que um parceiro pode ajudar.
  const lista = filtrarAnimais(dados.daRede, { org: filtros.org ? [filtros.org] : undefined, nivel: filtros.nivel ? [filtros.nivel] : undefined }, dados.organizacoes)
    .sort((a, b) => Number(b.nivel === "rede") - Number(a.nivel === "rede") || a.cadastradoEm - b.cadastradoEm);
  const seletor = cn(SELETOR, "w-auto max-md:min-w-0 max-md:flex-[1_1_9rem]");
  return (
    <>
      <Cabecalho titulo="Rede" texto="O que as outras organizações escolheram compartilhar com você. Interessados e lares delas não aparecem." />
      <VitrineIntegrada dados={dados} org={org} />
      <div className={cn(FILTROS_LINHA, "mt-8")}>
        <h2 className="mr-auto">{plural(lista.length, "animal de parceiros", "animais de parceiros")}</h2>
        <select aria-label="Organização" className={seletor} value={filtros.org} onChange={(e) => setFiltros((f) => ({ ...f, org: e.target.value }))}>
          <option value="">Todas as parceiras</option>
          {parceiras.map((o) => <option key={o.id} value={o.id}>{o.nome}</option>)}
        </select>
        <select aria-label="Compartilhamento" className={seletor} value={filtros.nivel} onChange={(e) => setFiltros((f) => ({ ...f, nivel: e.target.value }))}>
          <option value="">Rede e vitrine</option>
          <option value="rede">Só na rede</option>
          <option value="vitrine">Na vitrine</option>
        </select>
      </div>
      {lista.length
        ? <div className={MOSAICO}>{lista.map((a) => <CartaoParceiro key={a.id} animal={a} dona={orgPorId[a.orgId]} aoAjudar={() => setAjudando(a)} />)}</div>
        : <Vazio icone={Network} titulo="Nada compartilhado com esses filtros" texto="Tente ver todas as parceiras." />}
      {ajudando && <DialogoAjuda animal={ajudando} dona={orgPorId[ajudando.orgId]} aberto aoMudar={(aberto) => { if (!aberto) setAjudando(null); }} />}
    </>
  );
}

export function Rede() {
  return <ComDados consulta={useConsulta(carregarRede)}>{(dados) => <ConteudoRede dados={dados} />}</ComDados>;
}
