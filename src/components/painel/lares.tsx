"use client";

import Link from "next/link";
import { useLayoutEffect, useState, type FormEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { Calendar, House, Lock, PawPrint, Pencil, Phone, Plus, Trash2 } from "lucide-react";
import { formularioLarEsquema } from "@/application/esquemas";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Etiqueta, Foto, ICONE, Vazio } from "@/components/comum/exibicao";
import { Dialogo } from "@/components/comum/dialogo";
import { AREA, Campo, ENTRADA, FICHA, focarPrimeiroErro, GRADE_CAMPOS, GrupoCampos, LARGO, OPCAO_LINHA, SELETOR } from "@/components/comum/formulario";
import { useAcao, useAvisador } from "@/components/dados/provedor-dados";
import { comoNumero } from "@/components/publico/campos-perfil";
import { motivoParaNaoReceber, ocupacaoDoLar } from "@/domain/lares";
import { larVencendo } from "@/domain/pendencias";
import { DIA } from "@/domain/rotulos";
import { dataParaCampo, formatarData, plural } from "@/domain/texto";
import type { Animal, Especie, Lar } from "@/domain/tipos";
import { Cabecalho, ComDados, FICHA_DADOS, useDadosPainel, useOrg, type DadosPainel } from "./comum";

type EntradaLar = z.input<typeof formularioLarEsquema>;
type DadosLar = z.output<typeof formularioLarEsquema>;

const ACEITA: Record<Especie, string> = { cao: "Cães", gato: "Gatos" };

function prazo(lar: Lar, agora: number) {
  if (!lar.disponivelAte) return "Sem data para terminar";
  return lar.disponivelAte < agora - DIA ? "Prazo encerrado" : `Até ${formatarData(lar.disponivelAte)}`;
}

interface PropsCartao { lar: Lar; animais: Animal[]; agora: number; aoEditar: () => void; aoLevar: () => void; aoExcluir: () => void }

function CartaoLar({ lar, animais, agora, aoEditar, aoLevar, aoExcluir }: PropsCartao) {
  const moradores = animais.filter((a) => a.larId === lar.id);
  const livres = Math.max(0, lar.capacidade - moradores.length);
  const vencendo = larVencendo(lar, agora);
  const situacao = !lar.ativo ? <Etiqueta>Pausado</Etiqueta> : livres ? <Etiqueta tom="verde">{plural(livres, "vaga", "vagas")}</Etiqueta> : <Etiqueta tom="ambar">Lotado</Etiqueta>;
  return (
    <article className={cn("flex flex-col gap-4 rounded-raio-g border border-linha p-5", lar.ativo ? "bg-papel" : "bg-transparent")}>
      <header className="flex items-start justify-between gap-4">
        <div><h2 className="text-[1.125rem]">{lar.nome}</h2><p className="text-[0.9375rem] text-tinta-2">{lar.bairro}, {lar.cidade}</p></div>
        {situacao}
      </header>
      <ul className="flex flex-wrap gap-3" aria-label={`${moradores.length} de ${lar.capacidade} vagas ocupadas`}>
        {moradores.map((a) => (
          <li key={a.id} className="w-16 text-center text-[0.8125rem]">
            <Link href={`/painel/animais/${a.id}`} title={a.nome} className="group/vaga text-inherit no-underline">
              <Foto animal={a} tamanhos="64px" className="mb-1 size-16 rounded-raio object-cover" />
              <span className="group-hover/vaga:underline">{a.nome}</span>
            </Link>
          </li>
        ))}
        {Array.from({ length: livres }, (_, i) => (
          <li key={`livre-${i}`} className="w-16 text-center text-[0.8125rem] text-tinta-2">
            <span className="mb-1 grid size-16 place-items-center rounded-raio border border-dashed border-linha-forte text-tinta-3">
              {lar.ativo ? <Plus className={ICONE} aria-hidden /> : <Lock className={ICONE} aria-hidden />}
            </span>
            <span>{lar.ativo ? "Livre" : "Pausada"}</span>
          </li>
        ))}
      </ul>
      <ul className={cn(FICHA_DADOS, "mt-0")}>
        <li><PawPrint className={ICONE} aria-hidden />Recebe {lar.aceita.map((e) => ACEITA[e].toLowerCase()).join(" e ")}</li>
        <li className={cn(vencendo && "font-semibold text-ambar")}><Calendar className={ICONE} aria-hidden />{prazo(lar, agora)}</li>
        <li><Phone className={ICONE} aria-hidden />{lar.telefone}</li>
      </ul>
      {lar.obs && <p className="text-sm text-tinta-2">{lar.obs}</p>}
      <footer className="mt-auto flex flex-wrap gap-2">
        {lar.ativo && livres > 0 && <Button onClick={aoLevar}>Levar animal</Button>}
        <Button variant="discreto" onClick={aoEditar}><Pencil aria-hidden />Editar</Button>
        <Button variant="discreto" className="text-vermelho" aria-label={`Excluir lar de ${lar.nome}`} onClick={aoExcluir}><Trash2 aria-hidden />Excluir</Button>
      </footer>
    </article>
  );
}

function valoresDoLar(lar: Lar | undefined, cidadePadrao: string): EntradaLar {
  return {
    nome: lar?.nome ?? "", telefone: lar?.telefone ?? "", bairro: lar?.bairro ?? "", cidade: lar?.cidade ?? cidadePadrao,
    capacidade: lar?.capacidade ?? 1, ate: lar?.disponivelAte ? dataParaCampo(lar.disponivelAte) : "",
    aceita: lar?.aceita ?? ["cao", "gato"], obs: lar?.obs ?? "", ativo: lar?.ativo ?? true,
  };
}

function DialogoLar({ lar, aoFechar }: { lar: Lar | undefined; aoFechar: () => void }) {
  const org = useOrg();
  const agir = useAcao();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<EntradaLar, unknown, DadosLar>({
    resolver: zodResolver(formularioLarEsquema), defaultValues: valoresDoLar(lar, org.cidade), shouldFocusError: false,
  });
  async function salvar({ ate, ...campos }: DadosLar) {
    const disponivelAte = ate ? new Date(`${ate}T23:59`).getTime() : null;
    if ((await agir((r) => r.animais.salvarLar({ ...campos, disponivelAte }, lar?.id), "Lar salvo.")).ok) aoFechar();
  }
  const texto = (nome: "nome" | "telefone" | "bairro" | "cidade", rotulo: string) => (
    <Campo rotulo={rotulo} erro={errors[nome]}>{(c) => <input {...c} className={ENTRADA} maxLength={80} {...register(nome)} />}</Campo>
  );
  return (
    <Dialogo
      aberto
      aoMudar={(aberto) => { if (!aberto) aoFechar(); }}
      titulo={lar ? `Editar lar de ${lar.nome}` : "Cadastrar lar temporário"}
      confirmar={lar ? "Salvar" : "Cadastrar lar"}
      ocupado={isSubmitting}
      aoEnviar={(e) => { const f = e.currentTarget; return handleSubmit(salvar, () => focarPrimeiroErro(f))(e); }}
    >
      <p className="text-[0.9375rem] text-tinta-2">Avise a pessoa de que você guarda estes dados e para quê. Só a sua organização vê.</p>
      <div className={GRADE_CAMPOS}>
        {texto("nome", "Responsável pelo lar")}{texto("telefone", "WhatsApp")}{texto("bairro", "Bairro")}{texto("cidade", "Cidade")}
        <Campo rotulo="Quantos animais cabem" erro={errors.capacidade}>
          {(c) => <input {...c} type="number" min={1} max={50} className={ENTRADA} {...register("capacidade", { setValueAs: comoNumero })} />}
        </Campo>
        <Campo rotulo="Disponível até (opcional)">{(c) => <input {...c} type="date" className={ENTRADA} {...register("ate")} />}</Campo>
        <GrupoCampos legenda="Recebe" className={LARGO} erro={errors.aceita}>
          <div className="flex flex-wrap gap-2">
            {(Object.entries(ACEITA) as [Especie, string][]).map(([valor, rotulo]) => (
              <label key={valor} className={FICHA}><input type="checkbox" value={valor} {...register("aceita")} />{rotulo}</label>
            ))}
          </div>
        </GrupoCampos>
        <Campo rotulo="Observações" dica="Só sobre o espaço e os animais. Evite dados de saúde ou da família." erro={errors.obs} className={LARGO}>{(c) => <textarea {...c} className={AREA} maxLength={300} {...register("obs")} />}</Campo>
        <label className={cn(OPCAO_LINHA, LARGO)}><input type="checkbox" {...register("ativo")} /><span>Lar ativo, pode receber animais</span></label>
      </div>
    </Dialogo>
  );
}

function DialogoLevar({ lar, candidatos, aoFechar }: { lar: Lar; candidatos: Animal[]; aoFechar: () => void }) {
  const agir = useAcao();
  const [erro, setErro] = useState("");
  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const animalId = String(new FormData(e.currentTarget).get("animal") ?? "");
    if (!animalId) { setErro("Escolha o animal."); return; }
    if ((await agir((r) => r.animais.moverParaLar(animalId, lar.id), `Mudança para o lar de ${lar.nome} registrada.`)).ok) aoFechar();
  }
  return (
    <Dialogo aberto aoMudar={(aberto) => { if (!aberto) aoFechar(); }} titulo={`Levar para ${lar.nome}`} confirmar="Confirmar mudança" aoEnviar={enviar}>
      <Campo rotulo="Animal" erro={erro}>
        {(c) => (
          <select {...c} name="animal" className={SELETOR} defaultValue="" onChange={() => setErro("")}>
            <option value="">Escolha</option>
            {candidatos.map((a) => <option key={a.id} value={a.id}>{a.nome} ({a.larId ? "em outro lar" : "na sede"})</option>)}
          </select>
        )}
      </Campo>
    </Dialogo>
  );
}

function DialogoExcluirLar({ lar, moradores, aoFechar }: { lar: Lar; moradores: number; aoFechar: () => void }) {
  const agir = useAcao();
  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if ((await agir((r) => r.animais.excluirLar(lar.id), "Lar excluído.")).ok) aoFechar();
  }
  return (
    <Dialogo aberto aoMudar={(aberto) => { if (!aberto) aoFechar(); }} titulo={`Excluir o lar de ${lar.nome}?`} confirmar="Excluir lar" perigo aoEnviar={enviar}>
      <p>
        O contato e as observações serão apagados, e o nome sai do histórico.
        {moradores > 0 && ` ${plural(moradores, "animal volta", "animais voltam")} para a sede.`} Para só parar de usar, edite e desmarque “Lar ativo”.
      </p>
    </Dialogo>
  );
}

type Aberto = { tipo: "editar"; lar?: Lar } | { tipo: "excluir"; lar: Lar } | { tipo: "levar"; lar: Lar; candidatos: Animal[] } | null;

function ConteudoLares({ dados }: { dados: DadosPainel }) {
  const avisador = useAvisador();
  const [aberto, setAberto] = useState<Aberto>(null);
  const [agora] = useState(Date.now);
  // Fecha o diálogo quando a tela fica escondida pela navegação.
  useLayoutEffect(() => () => setAberto(null), []);
  const { lares, animais } = dados;
  const ativos = lares.filter((l) => l.ativo);
  const vagas = ativos.reduce((n, l) => n + Math.max(0, l.capacidade - ocupacaoDoLar(l, animais)), 0);
  const naSede = animais.filter((a) => !a.larId && a.status !== "adotado").length;
  const texto = lares.length
    ? `${plural(ativos.length, "lar ativo", "lares ativos")}, ${plural(vagas, "vaga livre", "vagas livres")}. ${plural(naSede, "animal está", "animais estão")} na sede.`
    : "";
  function levar(lar: Lar) {
    const candidatos = animais.filter((a) => a.status !== "adotado" && a.larId !== lar.id && !motivoParaNaoReceber(lar, a, animais));
    if (!candidatos.length) { avisador.erro("Nenhum animal compatível com este lar no momento."); return; }
    setAberto({ tipo: "levar", lar, candidatos });
  }
  const cadastrar = <Button variant="primario" onClick={() => setAberto({ tipo: "editar" })}><Plus aria-hidden />Cadastrar lar</Button>;
  return (
    <>
      <Cabecalho titulo="Lares temporários" texto={texto} acoes={cadastrar} />
      {lares.length ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(22rem,100%),1fr))] gap-5">
          {lares.map((l) => <CartaoLar key={l.id} lar={l} animais={animais} agora={agora} aoEditar={() => setAberto({ tipo: "editar", lar: l })} aoLevar={() => levar(l)} aoExcluir={() => setAberto({ tipo: "excluir", lar: l })} />)}
        </div>
      ) : (
        <Vazio icone={House} titulo="Nenhum lar cadastrado" texto="Registre quem pode receber animais, quantos cabem e até quando. As vagas aparecem aqui." acao={<Button variant="primario" onClick={() => setAberto({ tipo: "editar" })}>Cadastrar lar</Button>} />
      )}
      {aberto?.tipo === "editar" && <DialogoLar lar={aberto.lar} aoFechar={() => setAberto(null)} />}
      {aberto?.tipo === "excluir" && <DialogoExcluirLar lar={aberto.lar} moradores={ocupacaoDoLar(aberto.lar, animais)} aoFechar={() => setAberto(null)} />}
      {aberto?.tipo === "levar" && <DialogoLevar lar={aberto.lar} candidatos={aberto.candidatos} aoFechar={() => setAberto(null)} />}
    </>
  );
}

export function Lares() {
  return <ComDados consulta={useDadosPainel()}>{(dados) => <ConteudoLares dados={dados} />}</ComDados>;
}
