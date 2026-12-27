"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Heart, Search, SlidersHorizontal } from "lucide-react";
import type { Repositorio } from "@/application/portas";
import type { VitrinePublica } from "@/application/vitrine-publica";
import { Button } from "@/components/ui/button";
import { Carregando, Vazio } from "@/components/comum/exibicao";
import { SELETOR } from "@/components/comum/formulario";
import { useAcao, useConsulta } from "@/components/dados/provedor-dados";
import { filtrarAnimais } from "@/domain/filtros";
import { plural } from "@/domain/texto";
import type { Animal } from "@/domain/tipos";
import { CartaoPublico } from "./cartao-publico";
import {
  contarFiltrosAtivos, escreverEstado, filtrosVazios, lerEstado, ordenar, ORDENACOES, paraFiltrosDoDominio, POR_PAGINA,
  type ChaveFiltro, type EstadoVitrine, type Ordem, type ParametrosLidos,
} from "./estado-vitrine";
import { Abertura, BarraRede, GRUPOS_FIXOS, PainelFiltros, type GrupoFiltro } from "./partes-vitrine";

interface DadosVitrine extends VitrinePublica { favoritos: string[] }

const carregarVitrine = async (r: Repositorio): Promise<DadosVitrine> => {
  const [animais, organizacoes, favoritos] = await Promise.all([r.vitrine.vitrine(), r.vitrine.organizacoes(), r.vitrine.favoritos()]);
  return { animais, organizacoes, favoritos, agora: Date.now() };
};

const rolagemSuave = (): ScrollBehavior => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

/** Estado da tela guardado em memória e no endereço; uma mudança de endereço vinda de fora (link, voltar) é relida. */
function useEstadoDoEndereco(parametros: ParametrosLidos & { toString(): string }, aoMudarEndereco: (consulta: string) => void) {
  const consulta = parametros.toString();
  const [estado, setEstado] = useState(() => lerEstado(parametros));
  const [consultaVista, setConsultaVista] = useState(consulta);
  const [limite, setLimite] = useState(POR_PAGINA);
  if (consulta !== consultaVista) {
    setConsultaVista(consulta);
    if (consulta !== escreverEstado(estado)) {
      setEstado(lerEstado(parametros));
      setLimite(POR_PAGINA);
    }
  }
  function mudar(parcial: Partial<EstadoVitrine>) {
    const novo = { ...estado, ...parcial };
    setEstado(novo);
    setLimite(POR_PAGINA);
    aoMudarEndereco(escreverEstado(novo));
  }
  return { estado, mudar, limite, mostrarMais: () => setLimite((l) => l + POR_PAGINA) };
}

function resumirRede({ animais, organizacoes }: DadosVitrine) {
  const orgs = organizacoes
    .map((org) => ({ org, total: animais.filter((a) => a.orgId === org.id).length }))
    .filter(({ total }) => total > 0);
  const cidades = [...new Set(orgs.map(({ org }) => org.cidade))].sort((a, b) => a.localeCompare(b, "pt-BR"));
  const { especie, porte, idade, sexo, convivio } = GRUPOS_FIXOS;
  const grupos: GrupoFiltro[] = [especie, porte, idade, ["cidade", "Localização", Object.fromEntries(cidades.map((c) => [c, c]))], sexo, convivio];
  return { orgs, grupos, orgPorId: Object.fromEntries(organizacoes.map((o) => [o.id, o])) };
}

interface PropsVitrine {
  /** O que o servidor já leu: aparece na hora, e a tela confere com o banco em seguida. */
  inicial?: VitrinePublica;
  parametros: ParametrosLidos & { toString(): string };
  aoMudarEndereco: (consulta: string) => void;
}

export function Vitrine({ inicial, parametros, aoMudarEndereco }: PropsVitrine) {
  const [doServidor] = useState(() => inicial && { ...inicial, favoritos: [] });
  const consulta = useConsulta(carregarVitrine, [], doServidor);
  const agir = useAcao();
  const { estado, mudar, limite, mostrarMais } = useEstadoDoEndereco(parametros, aoMudarEndereco);
  const [filtrosAbertos, setFiltrosAbertos] = useState(false);
  const grade = useRef<HTMLDivElement>(null);
  const primeiroNovo = useRef<number | null>(null);
  const rolouParaAncora = useRef(false);

  const dados = consulta.dados;
  const rede = useMemo(() => (dados ? resumirRede(dados) : null), [dados]);
  const achados = useMemo(() => {
    if (!dados) return [];
    const filtrados = filtrarAnimais(dados.animais, paraFiltrosDoDominio(estado), dados.organizacoes)
      .filter((a) => !estado.soFavoritos || dados.favoritos.includes(a.id));
    return ordenar(filtrados, estado.ordem);
  }, [dados, estado]);

  // Depois de "Mostrar mais", o foco vai para o primeiro animal novo, para quem navega pelo teclado não voltar ao topo.
  useEffect(() => {
    if (primeiroNovo.current === null) return;
    grade.current?.querySelectorAll<HTMLAnchorElement>("h3 a")[primeiroNovo.current]?.focus();
    primeiroNovo.current = null;
  }, [limite]);

  // A grade só aparece depois de ler os dados, o que desloca as seções; reposiciona uma âncora vinda no endereço.
  useEffect(() => {
    if (!dados || rolouParaAncora.current) return;
    rolouParaAncora.current = true;
    if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, [dados]);

  const filtrosAtivos = contarFiltrosAtivos(estado.filtros);
  const limpar = () => mudar({ busca: "", filtros: filtrosVazios(), soFavoritos: false });
  const marcar = (chave: ChaveFiltro, valor: string, marcado: boolean) => {
    const atuais = estado.filtros[chave].filter((v) => v !== valor);
    mudar({ filtros: { ...estado.filtros, [chave]: marcado ? [...atuais, valor] : atuais } });
  };
  const buscar = (busca: string) => {
    mudar({ busca });
    document.getElementById("vitrine")?.scrollIntoView({ behavior: rolagemSuave() });
  };
  const favoritar = (animal: Animal) => agir((r) => r.vitrine.alternarFavorito(animal.id));
  const verMais = () => {
    primeiroNovo.current = limite;
    mostrarMais();
  };

  return (
    <>
      <Abertura totalAnimais={dados?.animais.length} totalOrgs={rede?.orgs.length} busca={estado.busca} aoBuscar={buscar} />
      <div className="limite">
        {rede && (
          <BarraRede
            orgs={rede.orgs}
            total={dados!.animais.length}
            selecionadas={estado.filtros.org}
            aoAlternar={(orgId) => marcar("org", orgId, !estado.filtros.org.includes(orgId))}
          />
        )}
        <div id="vitrine" className="grid scroll-mt-4 grid-cols-[14.5rem_minmax(0,1fr)] gap-10 border-t border-linha pt-7 pb-20 max-lg:grid-cols-1 max-lg:gap-5">
          <Button className="justify-self-start lg:hidden" aria-expanded={filtrosAbertos} aria-controls="filtros" onClick={() => setFiltrosAbertos((a) => !a)}>
            <SlidersHorizontal aria-hidden />Filtros{filtrosAtivos > 0 && ` (${filtrosAtivos})`}
          </Button>
          {rede && (
            <PainelFiltros
              grupos={rede.grupos}
              marcados={estado.filtros}
              aberto={filtrosAbertos}
              mostrarLimpar={filtrosAtivos > 0 || Boolean(estado.busca) || estado.soFavoritos}
              aoMarcar={marcar}
              aoLimpar={limpar}
            />
          )}
          <section aria-label="Animais disponíveis" className="lg:col-start-2 lg:row-start-1">
            <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl">Animais para adoção</h2>
                <p className="text-tinta-2" role="status">
                  {dados && `${plural(achados.length, "animal encontrado", "animais encontrados")}${estado.busca ? ` para “${estado.busca}”` : ""}`}
                </p>
              </div>
              <div className="flex gap-2 max-md:w-full">
                <Button
                  aria-pressed={estado.soFavoritos}
                  onClick={() => mudar({ soFavoritos: !estado.soFavoritos })}
                  className="aria-pressed:border-acao aria-pressed:bg-acao-suave aria-pressed:text-acao-escura"
                >
                  <Heart aria-hidden />Favoritos
                </Button>
                <label className="sr-only" htmlFor="ordem">Ordenar por</label>
                <select id="ordem" className={`${SELETOR} w-auto text-[0.9375rem] max-md:min-w-0 max-md:flex-1`} value={estado.ordem} onChange={(e) => mudar({ ordem: e.target.value as Ordem })}>
                  {Object.entries(ORDENACOES).map(([valor, rotulo]) => <option key={valor} value={valor}>{rotulo}</option>)}
                </select>
              </div>
            </header>
            {consulta.erro && <p role="alert" className="text-vermelho">{consulta.erro}</p>}
            {consulta.carregando && <Carregando />}
            {dados && rede && (
              achados.length > 0 ? (
                <div ref={grade}>
                  <div className="grid grid-cols-[repeat(auto-fill,minmax(min(16rem,100%),1fr))] gap-6">
                    {achados.slice(0, limite).map((animal) => (
                      <CartaoPublico key={animal.id} agora={dados.agora} animal={animal} org={rede.orgPorId[animal.orgId]} favorito={dados.favoritos.includes(animal.id)} aoFavoritar={favoritar} />
                    ))}
                  </div>
                  {achados.length > limite && (
                    <Button className="mx-auto mt-8 flex" onClick={verMais}>
                      Mostrar mais {Math.min(POR_PAGINA, achados.length - limite)} de {achados.length - limite}
                    </Button>
                  )}
                </div>
              ) : estado.soFavoritos && dados.favoritos.length === 0 ? (
                <Vazio icone={Heart} titulo="Nenhum favorito ainda" texto="Toque no coração de um animal para guardar aqui e comparar com calma." acao={<Button onClick={limpar}>Ver todos os animais</Button>} />
              ) : (
                <Vazio icone={Search} titulo="Nenhum animal com esses filtros" texto="Tente tirar um filtro. Cidades vizinhas também costumam valer a viagem." acao={<Button onClick={limpar}>Limpar filtros</Button>} />
              )
            )}
          </section>
        </div>
      </div>
    </>
  );
}

function trocarEndereco(consulta: string) {
  window.history.replaceState(null, "", `${location.pathname}${consulta ? `?${consulta}` : ""}${location.hash}`);
}

/** Liga a vitrine ao endereço do navegador. Precisa de <Suspense> acima, por causa de useSearchParams. */
export function VitrinePeloEndereco({ inicial }: { inicial: VitrinePublica }) {
  return <Vitrine inicial={inicial} parametros={useSearchParams()} aoMudarEndereco={trocarEndereco} />;
}

const SEM_FILTROS = new URLSearchParams();

/** Vai no HTML pré-renderizado, onde ainda não há endereço: a lista inteira, sem filtros. */
export function VitrineSemEndereco({ inicial }: { inicial: VitrinePublica }) {
  return <Vitrine inicial={inicial} parametros={SEM_FILTROS} aoMudarEndereco={() => undefined} />;
}
