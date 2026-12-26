"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Calendar, ChevronRight, House, LayoutGrid, List, PawPrint, Plus, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Carregando, EtiquetaStatus, Foto, ICONE, IconeNivel, Vazio } from "@/components/comum/exibicao";
import { SELETOR } from "@/components/comum/formulario";
import { filtrarAnimais } from "@/domain/filtros";
import { ESPECIES, NIVEIS } from "@/domain/rotulos";
import { formatarData, plural, resumoAnimal, tempoAtras } from "@/domain/texto";
import type { Animal, Lar, Status } from "@/domain/tipos";
import {
  abertasDoAnimal, Cabecalho, ComDados, FICHA_DADOS, FILTROS_LINHA, Miniatura, MOSAICO, SeletorNivel, SeletorStatus, TABELA, useDadosPainel, type DadosPainel,
} from "./comum";

interface Filtros { busca: string; status: string; especie: string; nivel: string }
const SEM_FILTROS: Filtros = { busca: "", status: "", especie: "", nivel: "" };
type Modo = "mosaico" | "lista";

const NUMEROS: [string, Status | ""][] = [["Todos", ""], ["Disponíveis", "disponivel"], ["Reservados", "reservado"], ["Em tratamento", "tratamento"], ["Adotados", "adotado"]];

export const localDoAnimal = (a: Animal, lares: Lar[]) => (a.status === "adotado" ? "Com a família" : lares.find((l) => l.id === a.larId)?.nome ?? "Sede");

/** Filtros da tela; a busca da barra superior e os atalhos do Início chegam pelo endereço e substituem os atuais. */
function useFiltros() {
  const parametros = useSearchParams();
  const consulta = parametros.toString();
  const lerDoEndereco = (): Filtros => ({ ...SEM_FILTROS, busca: parametros.get("busca") ?? "", status: parametros.get("status") ?? "" });
  const [filtros, setFiltros] = useState(lerDoEndereco);
  const [consultaVista, setConsultaVista] = useState(consulta);
  if (consulta !== consultaVista) {
    setConsultaVista(consulta);
    setFiltros(lerDoEndereco());
  }
  return { filtros, mudar: (parcial: Partial<Filtros>) => setFiltros((f) => ({ ...f, ...parcial })), limpar: () => setFiltros(SEM_FILTROS) };
}

function Numeros({ animais, status, aoEscolher }: { animais: Animal[]; status: string; aoEscolher: (s: string) => void }) {
  return (
    <div role="group" aria-label="Filtrar por status" className="mb-5 grid grid-cols-5 gap-3 max-md:grid-cols-2">
      {NUMEROS.map(([rotulo, valor]) => (
        <button
          key={rotulo}
          type="button"
          aria-pressed={status === valor}
          onClick={() => aoEscolher(valor)}
          className="grid gap-0.5 rounded-raio-g border border-linha bg-papel px-4 py-3.5 text-left first:max-md:col-span-full hover:border-linha-forte aria-pressed:border-acao aria-pressed:bg-acao-suave aria-pressed:shadow-[inset_0_0_0_1px_var(--color-acao)]"
        >
          <span className="text-[0.9375rem] text-tinta-2">{rotulo}</span>
          <strong className="text-[1.625rem] leading-[1.15] tabular-nums">{valor ? animais.filter((a) => a.status === valor).length : animais.length}</strong>
        </button>
      ))}
    </div>
  );
}

function CartaoAnimal({ animal, dados }: { animal: Animal; dados: DadosPainel }) {
  const abertas = abertasDoAnimal(dados.solicitacoes, animal.id).length;
  const endereco = `/painel/animais/${animal.id}`;
  return (
    <article className="relative flex flex-col overflow-hidden rounded-raio-g border border-linha bg-papel hover:border-linha-forte">
      <Link href={endereco} tabIndex={-1} aria-hidden><Foto animal={animal} className="aspect-[4/3] w-full object-cover object-[50%_10%]" /></Link>
      <EtiquetaStatus status={animal.status} className="absolute top-3 left-3" />
      <div className="flex flex-1 flex-col p-4 text-[0.9375rem]">
        <h3 className="text-[1.125rem]"><Link href={endereco} className="text-inherit no-underline hover:underline hover:underline-offset-[0.2em]">{animal.nome}</Link></h3>
        <p>{resumoAnimal(animal)}</p>
        <ul className={FICHA_DADOS}>
          <li><House className={ICONE} aria-hidden />{localDoAnimal(animal, dados.lares)}</li>
          <li><IconeNivel nivel={animal.nivel} />{NIVEIS[animal.nivel].rotulo}</li>
          <li><Calendar className={ICONE} aria-hidden />Entrou {tempoAtras(animal.cadastradoEm)}</li>
        </ul>
        {abertas > 0 && (
          <Link href="/painel/interessados" className="mt-auto flex items-center justify-between pt-3 font-semibold no-underline hover:underline">
            {plural(abertas, "interessado", "interessados")}<ChevronRight className={ICONE} aria-hidden />
          </Link>
        )}
      </div>
    </article>
  );
}

function Tabela({ lista, dados }: { lista: Animal[]; dados: DadosPainel }) {
  return (
    <div className={TABELA}>
      <table>
        <thead><tr><th>Animal</th><th>Status</th><th>Quem vê</th><th>Onde está</th><th className="text-right!">Interessados</th><th>Entrada</th></tr></thead>
        <tbody>
          {lista.map((a) => (
            <tr key={a.id}>
              <td><Miniatura animal={a} className="min-w-52" /></td>
              <td><SeletorStatus animal={a} /></td>
              <td>{a.status === "adotado" ? "Fora da vitrine" : <SeletorNivel animal={a} />}</td>
              <td>{localDoAnimal(a, dados.lares)}</td>
              <td className="text-right tabular-nums">{abertasDoAnimal(dados.solicitacoes, a.id).length}</td>
              <td className="whitespace-nowrap tabular-nums">{formatarData(a.cadastradoEm)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const NOVO = <Link className={buttonVariants({ variant: "primario" })} href="/painel/animais/novo"><Plus aria-hidden />Cadastrar animal</Link>;

function ConteudoAnimais({ dados }: { dados: DadosPainel }) {
  const { filtros, mudar, limpar } = useFiltros();
  const [modo, setModo] = useState<Modo>("mosaico");
  const so = (valor: string) => (valor ? [valor] : undefined);
  const lista = filtrarAnimais(dados.animais, { busca: filtros.busca, status: so(filtros.status), especie: so(filtros.especie), nivel: so(filtros.nivel) }, dados.organizacoes)
    .sort((a, b) => b.cadastradoEm - a.cadastradoEm);

  let resultado;
  if (!dados.animais.length) {
    resultado = <Vazio icone={PawPrint} titulo="Nenhum animal cadastrado" texto="O primeiro cadastro leva poucos minutos. Você pode completar os detalhes depois." acao={<Link className={buttonVariants({ variant: "primario" })} href="/painel/animais/novo">Cadastrar animal</Link>} />;
  } else if (!lista.length) {
    resultado = <Vazio icone={Search} titulo="Nenhum animal com esses filtros" texto="Mude o status ou limpe a busca." acao={<Button onClick={limpar}>Limpar filtros</Button>} />;
  } else {
    resultado = modo === "mosaico" ? <div className={MOSAICO}>{lista.map((a) => <CartaoAnimal key={a.id} animal={a} dados={dados} />)}</div> : <Tabela lista={lista} dados={dados} />;
  }

  const seletorFiltro = cn(SELETOR, "w-auto max-md:min-w-0 max-md:flex-[1_1_9rem]");
  return (
    <>
      <Cabecalho titulo="Animais" texto="Cadastro centralizado e disponibilidade." acoes={NOVO} />
      <Numeros animais={dados.animais} status={filtros.status} aoEscolher={(status) => mudar({ status })} />
      <div className={FILTROS_LINHA}>
        <div className="relative flex-[1_1_14rem]">
          <Search className={cn(ICONE, "pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-tinta-3")} aria-hidden />
          <input type="search" value={filtros.busca} onChange={(e) => mudar({ busca: e.target.value })} placeholder="Nome ou raça" aria-label="Buscar por nome ou raça" className="campo-texto pl-10" />
        </div>
        <select aria-label="Espécie" className={seletorFiltro} value={filtros.especie} onChange={(e) => mudar({ especie: e.target.value })}>
          <option value="">Todas as espécies</option>
          {Object.entries(ESPECIES).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
        </select>
        <select aria-label="Quem vê" className={seletorFiltro} value={filtros.nivel} onChange={(e) => mudar({ nivel: e.target.value })}>
          <option value="">Qualquer compartilhamento</option>
          {Object.entries(NIVEIS).map(([v, n]) => <option key={v} value={v}>{n.rotulo}</option>)}
        </select>
        <div role="group" aria-label="Modo de exibição" className="flex rounded-raio bg-[#e2e7ef] p-[0.1875rem] max-md:w-full">
          {([["mosaico", LayoutGrid, "Mosaico"], ["lista", List, "Lista"]] as const).map(([valor, Icone, rotulo]) => (
            <button
              key={valor}
              type="button"
              aria-pressed={modo === valor}
              onClick={() => setModo(valor)}
              className="inline-flex min-h-[2.375rem] items-center gap-2 rounded-md px-3.5 text-[0.9375rem] font-semibold text-tinta-2 max-md:flex-1 max-md:justify-center aria-pressed:bg-papel aria-pressed:text-tinta aria-pressed:shadow-[0_1px_3px_rgb(20_33_61/0.16)]"
            >
              <Icone className={ICONE} aria-hidden />{rotulo}
            </button>
          ))}
        </div>
      </div>
      {resultado}
    </>
  );
}

function AnimaisComDados() {
  return <ComDados consulta={useDadosPainel()}>{(dados) => <ConteudoAnimais dados={dados} />}</ComDados>;
}

export function Animais() {
  return <Suspense fallback={<Carregando />}><AnimaisComDados /></Suspense>;
}
