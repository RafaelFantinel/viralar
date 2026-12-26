"use client";

import Link from "next/link";
import { useLayoutEffect, useState, type FormEvent } from "react";
import { Bell, Check, HandHeart, History, Network, Settings, Users } from "lucide-react";
import type { Repositorio } from "@/application/portas";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Etiqueta, ICONE, Quadro, Vazio } from "@/components/comum/exibicao";
import { Dialogo } from "@/components/comum/dialogo";
import { SELETOR } from "@/components/comum/formulario";
import { useAcao, useConsulta } from "@/components/dados/provedor-dados";
import { diasDesde, formatarData, plural, tempoAtras } from "@/domain/texto";
import type { Adocao, Animal, Notificacao, TipoMovimentacao } from "@/domain/tipos";
import { BLOCO, Cabecalho, ComDados, ListaMovimentos, Miniatura, TABELA, TIPOS_MOVIMENTACAO, useDadosPainel, type DadosPainel } from "./comum";

function ConteudoMovimentacoes({ dados }: { dados: DadosPainel }) {
  const [tipo, setTipo] = useState<TipoMovimentacao | "">("");
  const lista = dados.movimentacoes.filter((m) => !tipo || m.tipo === tipo).sort((a, b) => b.data - a.data);
  const porDia = new Map<string, typeof lista>();
  lista.forEach((m) => { const dia = formatarData(m.data); porDia.set(dia, [...(porDia.get(dia) ?? []), m]); });
  const filtro = (
    <select aria-label="Tipo de movimentação" className={cn(SELETOR, "w-auto")} value={tipo} onChange={(e) => setTipo(e.target.value as TipoMovimentacao | "")}>
      <option value="">Todos os tipos</option>
      {Object.entries(TIPOS_MOVIMENTACAO).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
    </select>
  );
  return (
    <>
      <Cabecalho titulo="Movimentações" texto="Tudo o que aconteceu com cada animal, em ordem." acoes={filtro} />
      {lista.length ? (
        <div className={cn(BLOCO, "grid gap-7")}>
          {[...porDia].map(([dia, itens]) => (
            <section key={dia} className="grid grid-cols-[8rem_minmax(0,1fr)] gap-6 max-md:grid-cols-1 max-md:gap-2">
              <h2 className="pt-2 text-[0.9375rem]">{dia}</h2>
              <ListaMovimentos lista={itens} animais={dados.animais} />
            </section>
          ))}
        </div>
      ) : (
        <Vazio icone={History} titulo="Nada registrado" texto={tipo ? "Nenhuma movimentação deste tipo." : "Entradas, mudanças de lar e de status aparecem aqui sozinhas."} />
      )}
    </>
  );
}

export function Movimentacoes() {
  return <ComDados consulta={useDadosPainel()}>{(dados) => <ConteudoMovimentacoes dados={dados} />}</ComDados>;
}

function DialogoDevolucao({ adocao, nome, aoFechar }: { adocao: Adocao; nome: string; aoFechar: () => void }) {
  const agir = useAcao();
  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if ((await agir((r) => r.solicitacoes.registrarDevolucao(adocao.id), `${nome} voltou para o cadastro.`)).ok) aoFechar();
  }
  return (
    <Dialogo aberto aoMudar={(aberto) => { if (!aberto) aoFechar(); }} titulo={`Registrar devolução de ${nome}`} confirmar="Registrar devolução" aoEnviar={enviar}>
      <p>{nome} volta para o seu cadastro como Indisponível. Quando estiver bem, mude para Disponível e ele retorna à vitrine.</p>
    </Dialogo>
  );
}

const carregarAdocoes = async (r: Repositorio) => {
  const [adocoes, animais] = await Promise.all([r.solicitacoes.minhasAdocoes(), r.animais.meusAnimais()]);
  return { adocoes: [...adocoes].sort((a, b) => b.data - a.data), animais };
};

function ConteudoAdocoes({ adocoes, animais }: { adocoes: Adocao[]; animais: Animal[] }) {
  const [devolvendo, setDevolvendo] = useState<Adocao | null>(null);
  useLayoutEffect(() => () => setDevolvendo(null), []);
  const animalDe = (ad: Adocao) => animais.find((a) => a.id === ad.animalId)!;
  return (
    <>
      <Cabecalho titulo="Adoções" texto="Registros concluídos pela sua organização." />
      {adocoes.length ? (
        <div className={TABELA}>
          <table>
            <thead><tr><th>Animal</th><th>Adotante</th><th>Data</th><th className="text-right!">Dias até a adoção</th><th>Observações</th><th><span className="sr-only">Ações</span></th></tr></thead>
            <tbody>
              {adocoes.map((ad) => {
                const animal = animalDe(ad);
                return (
                  <tr key={ad.id}>
                    <td><Miniatura animal={animal} className="min-w-52" /></td>
                    <td><strong>{ad.adotante}</strong><br /><span className="text-tinta-2">{ad.cidade}</span></td>
                    <td className="whitespace-nowrap tabular-nums">{formatarData(ad.data)}</td>
                    <td className="text-right tabular-nums">{diasDesde(animal.cadastradoEm, ad.data)}</td>
                    <td className="min-w-56 text-tinta-2">{ad.observacoes || "Sem observações"}</td>
                    <td>{ad.devolvidaEm ? <Etiqueta tom="ambar">Devolvido</Etiqueta> : <Button className="whitespace-nowrap" onClick={() => setDevolvendo(ad)}>Registrar devolução</Button>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <Vazio icone={HandHeart} titulo="Nenhuma adoção registrada" texto="Quando você aprovar um interessado, o registro fica guardado aqui." acao={<Link className={buttonVariants()} href="/painel/interessados">Ver interessados</Link>} />
      )}
      {devolvendo && <DialogoDevolucao adocao={devolvendo} nome={animalDe(devolvendo).nome} aoFechar={() => setDevolvendo(null)} />}
    </>
  );
}

export function Adocoes() {
  return <ComDados consulta={useConsulta(carregarAdocoes)}>{(dados) => <ConteudoAdocoes {...dados} />}</ComDados>;
}

function ItemNotificacao({ n }: { n: Notificacao }) {
  const agir = useAcao();
  const Icone = n.tipo === "rede" ? Network : Users;
  return (
    <li className="[&+li]:border-t [&+li]:border-linha">
      <Link href={n.link} onClick={() => { if (!n.lida) void agir((r) => r.rede.lerNotificacao(n.id)); }} className="flex items-start gap-4 px-5 py-4 text-inherit no-underline hover:bg-fundo focus-visible:-outline-offset-3">
        <Quadro tom={n.tipo === "rede" ? "azul" : "cinza"}><Icone className={ICONE} aria-hidden /></Quadro>
        <span>
          <strong className={cn("block", n.lida ? "font-medium" : "font-bold")}>{n.texto}</strong>
          {n.detalhe && <span className="block text-[0.9375rem] text-tinta-2">{n.detalhe}</span>}
          <small className="text-sm text-tinta-2">{tempoAtras(n.data)}</small>
        </span>
        {!n.lida && <Etiqueta tom="ambar" className="ml-auto">Nova</Etiqueta>}
      </Link>
    </li>
  );
}

function ConteudoNotificacoes({ lista }: { lista: Notificacao[] }) {
  const agir = useAcao();
  const naoLidas = lista.filter((n) => !n.lida).length;
  const acoes = (
    <>
      {naoLidas > 0 && <Button onClick={() => agir((r) => r.rede.lerTodas())}><Check aria-hidden />Marcar todas como lidas</Button>}
      <Link className={buttonVariants()} href="/painel/ajustes"><Settings aria-hidden />Canais</Link>
    </>
  );
  return (
    <>
      <Cabecalho titulo="Notificações" texto={naoLidas ? `${plural(naoLidas, "não lida", "não lidas")}.` : "Tudo lido."} acoes={acoes} />
      {lista.length
        ? <ul className={cn(BLOCO, "overflow-hidden p-0")}>{lista.map((n) => <ItemNotificacao key={n.id} n={n} />)}</ul>
        : <Vazio icone={Bell} titulo="Nenhuma notificação" texto="Novos interessados e ofertas de ajuda da rede chegam por aqui." />}
    </>
  );
}

export function Notificacoes() {
  const consulta = useConsulta(async (r) => [...(await r.rede.minhasNotificacoes())].sort((a, b) => b.data - a.data));
  return <ComDados consulta={consulta}>{(lista) => <ConteudoNotificacoes lista={lista} />}</ComDados>;
}
