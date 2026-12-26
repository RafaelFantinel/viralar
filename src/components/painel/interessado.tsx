"use client";

import { useParams } from "next/navigation";
import { Suspense, type FormEvent } from "react";
import { CircleCheck, Mail, Phone, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Carregando, Etiqueta, EtiquetaNota, EtiquetaStatus, ICONE, ListaCriterios } from "@/components/comum/exibicao";
import { AREA, Campo } from "@/components/comum/formulario";
import { useTituloDaPagina } from "@/components/comum/titulo";
import { useAcao } from "@/components/dados/provedor-dados";
import { MARCA } from "@/domain/marca";
import { EXPERIENCIAS, MORADIAS } from "@/domain/rotulos";
import { tempoAtras } from "@/domain/texto";
import type { Animal, Etapa, Perfil, Solicitacao } from "@/domain/tipos";
import { BLOCO, Cabecalho, ComDados, compatibilidade, FICHA_DADOS, Miniatura, NaoEncontrado, TITULO_BLOCO, TOPO_BLOCO, useDadosPainel, Voltar, type DadosPainel } from "./comum";
import { DadosPessoais } from "./dados-pessoais";
import { useMudarEtapa } from "./etapas";

const TRILHA: [Etapa, string][] = [["nova", "Recebida"], ["analise", "Em análise"], ["visita", "Visita"], ["adotada", "Adoção"]];
const RITMOS: Record<number, string> = { 1: "Calmo", 2: "Moderado", 3: "Agitado" };
const PROXIMA: Partial<Record<Etapa, [Etapa, string]>> = { nova: ["analise", "Começar análise"], analise: ["visita", "Marcar visita"], visita: ["adotada", "Registrar adoção"] };

function respostas(p: Perfil): [string, string][] {
  const moradores = [p.criancas && "crianças", p.caes && "cães", p.gatos && "gatos"].filter(Boolean).join(", ");
  return [
    ["Moradia", MORADIAS[p.moradia]], ["Animal sozinho", p.horasSozinho > 8 ? "Mais de 8 h por dia" : `Até ${p.horasSozinho} h por dia`],
    ["Ritmo da casa", RITMOS[p.energia]], ["Experiência", EXPERIENCIAS[p.experiencia]], ["Já vivem na casa", moradores || "só adultos"], ["Cidade", p.cidade],
  ];
}

function Trilha({ etapa }: { etapa: Etapa }) {
  const atual = TRILHA.findIndex(([e]) => e === etapa);
  return (
    <ol className="mb-6 grid grid-cols-4 gap-1.5">
      {TRILHA.map(([e, rotulo], i) => (
        <li
          key={e}
          aria-current={i === atual ? "step" : undefined}
          className={cn("border-t-4 pt-2 text-[0.9375rem] text-tinta-2", i < atual ? "border-tinta" : i === atual ? "border-acao font-semibold text-tinta" : "border-[#cdd5e1]")}
        >
          {rotulo}
        </li>
      ))}
    </ol>
  );
}

interface PropsDecisao { solicitacao: Solicitacao; animal: Animal; aoMudar: (etapa: Etapa) => void }

function Decisao({ solicitacao: s, animal, aoMudar }: PropsDecisao) {
  if (s.etapa === "adotada") return <p className="flex items-center gap-2 font-semibold text-verde"><CircleCheck className={ICONE} aria-hidden />Adoção registrada</p>;
  if (s.etapa === "encerrada") {
    return (
      <>
        <p>{s.motivo}</p>
        {animal.status !== "adotado" && <Button className="mt-3 w-full" onClick={() => aoMudar("analise")}>Reabrir análise</Button>}
      </>
    );
  }
  const [proxima, rotulo] = PROXIMA[s.etapa]!;
  return (
    <div className="grid gap-2">
      <Button variant="primario" className="w-full" onClick={() => aoMudar(proxima)}>{rotulo}</Button>
      {s.etapa !== "visita" && <Button className="w-full" onClick={() => aoMudar("adotada")}>Aprovar e registrar adoção</Button>}
      <Button variant="discreto" className="w-full text-vermelho" onClick={() => aoMudar("encerrada")}>Não aprovar</Button>
    </div>
  );
}

function Anotacoes({ solicitacao }: { solicitacao: Solicitacao }) {
  const agir = useAcao();
  function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const texto = String(new FormData(e.currentTarget).get("anotacoes") ?? "").trim();
    void agir((r) => r.solicitacoes.anotar(solicitacao.id, texto), "Anotações salvas.");
  }
  return (
    <section className={BLOCO}>
      <form onSubmit={salvar}>
        <Campo rotulo="Anotações da equipe" dica="Anote só o necessário para a adoção. Evite saúde, religião, renda e dados de crianças.">
          {(c) => <textarea {...c} name="anotacoes" className={AREA} maxLength={1000} placeholder="Só a sua organização lê" defaultValue={solicitacao.anotacoes} />}
        </Campo>
        <Button type="submit" className="mt-3">Salvar anotações</Button>
      </form>
    </section>
  );
}

function FichaInteressado({ solicitacao: s, dados }: { solicitacao: Solicitacao; dados: DadosPainel }) {
  const animal = dados.animais.find((a) => a.id === s.animalId)!;
  const { mudar, dialogos } = useMudarEtapa(dados.solicitacoes);
  const c = compatibilidade(s.perfil, animal, dados.organizacoes);
  return (
    <>
      <Voltar href="/painel/interessados">Interessados</Voltar>
      <Cabecalho titulo={s.nome} texto={`Quer adotar ${animal.nome}. Chegou ${tempoAtras(s.criadaEm)}.`} />
      {s.etapa !== "encerrada" ? <Trilha etapa={s.etapa} /> : <p className="mb-5"><Etiqueta>Encerrada</Etiqueta></p>}
      <div className="grid grid-cols-[minmax(0,1fr)_20rem] items-start gap-5 max-xl:grid-cols-1">
        <div className="grid content-start gap-5">
          <section className={BLOCO}>
            <header className={TOPO_BLOCO}><h2>Compatibilidade com {animal.nome}</h2><EtiquetaNota nota={c.nota} /></header>
            {c.impedimentos.length > 0 && (
              <p className="mb-4 flex gap-2 rounded-raio bg-vermelho-suave px-4 py-3 text-[0.9375rem] font-medium text-vermelho">
                <TriangleAlert className={cn(ICONE, "mt-[0.2em]")} aria-hidden />Há um impedimento de convivência. A nota fica limitada até isso ser resolvido.
              </p>
            )}
            <ListaCriterios criterios={[...c.criterios].sort((x, y) => x.nota - y.nota)} />
            <p className="mt-4 text-sm text-tinta-2">A nota ordena e explica. A decisão é da sua equipe.</p>
          </section>
          <section className={BLOCO}>
            <h2 className={TITULO_BLOCO}>Respostas do formulário</h2>
            {s.mensagem && <blockquote className="mb-5 max-w-[65ch] text-[1.0625rem] before:content-['“'] after:content-['”']">{s.mensagem}</blockquote>}
            <dl className="grid grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] gap-x-6 gap-y-4">
              {respostas(s.perfil).map(([t, v]) => <div key={t}><dt className="text-sm text-tinta-2">{t}</dt><dd className="font-semibold">{v}</dd></div>)}
            </dl>
          </section>
          <Anotacoes key={s.anotacoes} solicitacao={s} />
        </div>
        <aside className="grid content-start gap-5">
          <section className={BLOCO}><h2 className={TITULO_BLOCO}>Decisão</h2><Decisao solicitacao={s} animal={animal} aoMudar={(etapa) => mudar(s, animal, etapa)} /></section>
          <section className={BLOCO}>
            <h2 className={TITULO_BLOCO}>Contato</h2>
            <ul className={cn(FICHA_DADOS, "mt-0 text-[0.9375rem]")}>
              <li><Phone className={ICONE} aria-hidden /><a href={`tel:${s.telefone.replace(/[^\d+]/g, "")}`}>{s.telefone}</a></li>
              <li><Mail className={ICONE} aria-hidden /><a href={`mailto:${encodeURIComponent(s.email).replace("%40", "@")}`}>{s.email}</a></li>
            </ul>
          </section>
          <section className={BLOCO}>
            <h2 className={TITULO_BLOCO}>Animal</h2>
            <Miniatura animal={animal} />
            <div className="mt-3"><EtiquetaStatus status={animal.status} /></div>
          </section>
          <DadosPessoais solicitacao={s} />
        </aside>
      </div>
      {dialogos}
    </>
  );
}

function FichaPeloId({ id }: { id: string }) {
  const consulta = useDadosPainel();
  const solicitacao = consulta.dados?.solicitacoes.find((s) => s.id === id);
  useTituloDaPagina(solicitacao ? `${solicitacao.nome} | ${MARCA}` : undefined);
  return <ComDados consulta={consulta}>{(dados) => (solicitacao ? <FichaInteressado solicitacao={solicitacao} dados={dados} /> : <NaoEncontrado />)}</ComDados>;
}

function FichaPelaRota() {
  return <FichaPeloId id={useParams<{ id: string }>().id} />;
}

export function Interessado() {
  return <Suspense fallback={<Carregando />}><FichaPelaRota /></Suspense>;
}
