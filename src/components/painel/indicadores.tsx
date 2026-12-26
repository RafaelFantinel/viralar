"use client";

import type { Repositorio } from "@/application/portas";
import { cn } from "@/lib/utils";
import { NomeOrg } from "@/components/comum/exibicao";
import { useConsulta } from "@/components/dados/provedor-dados";
import type { EtapaFunil, Indicadores as DadosIndicadores, SerieOrganizacao } from "@/domain/indicadores";
import { plural } from "@/domain/texto";
import { BLOCO, Cabecalho, ComDados, TABELA, TITULO_BLOCO, useOrg } from "./comum";

const ALTURA = 200;
const LINHAS_DO_EIXO = 3;
const nomeMes = (data: Date, estilo: "short" | "long" = "short") => data.toLocaleDateString("pt-BR", { month: estilo }).replace(".", "");
const somar = (lista: number[]) => lista.reduce((a, b) => a + b, 0);

/** Texto de cada mês para leitor de tela: total e valor por organização. */
export function descreverMes(meses: Date[], series: SerieOrganizacao[], i: number) {
  const total = somar(series.map((s) => s.valores[i]));
  const visiveis = series.filter((s) => somar(s.valores) > 0);
  return `${nomeMes(meses[i], "long")}: ${plural(total, "adoção", "adoções")}. ${visiveis.map((s) => `${s.org.nome} ${s.valores[i]}`).join(", ")}`;
}

function Grafico({ meses, series }: Pick<DadosIndicadores, "meses" | "series">) {
  const totais = meses.map((_, i) => somar(series.map((s) => s.valores[i])));
  const passo = Math.max(1, Math.ceil(Math.max(...totais) / LINHAS_DO_EIXO));
  const topo = passo * LINHAS_DO_EIXO;
  const visiveis = series.filter((s) => somar(s.valores) > 0);
  const grade = `repeating-linear-gradient(var(--color-linha) 0 1px, transparent 1px calc((${ALTURA}px - 1px) / ${LINHAS_DO_EIXO})) 0 0 / 100% ${ALTURA}px no-repeat`;
  return (
    <>
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[0.9375rem]">{visiveis.map((s) => <li key={s.org.id}><NomeOrg org={s.org} /></li>)}</ul>
      <div className="mt-7 grid grid-cols-[1.75rem_minmax(0,1fr)]">
        <div className="flex flex-col justify-between text-[0.8125rem] text-tinta-2 tabular-nums" style={{ height: ALTURA }} aria-hidden>
          {[3, 2, 1, 0].map((n) => <span key={n} className="leading-0">{n * passo}</span>)}
        </div>
        <div className="grid auto-cols-[minmax(0,1fr)] grid-flow-col" style={{ background: grade }}>
          {meses.map((mes, i) => (
            <button key={mes.getTime()} type="button" aria-label={descreverMes(meses, series, i)} className="group/mes relative cursor-default border-0 bg-transparent p-0 hover:bg-[rgb(20_33_61/0.05)] focus-visible:bg-[rgb(20_33_61/0.05)]">
              <span className="mx-auto flex w-6 flex-col justify-end gap-0.5" style={{ height: ALTURA }}>
                <strong className="text-center text-sm leading-[1.4]">{totais[i]}</strong>
                {[...visiveis].reverse().filter((s) => s.valores[i] > 0).map((s, j) => (
                  <span key={s.org.id} className={cn(j === 0 && "rounded-t")} style={{ height: `${(s.valores[i] / topo) * 100}%`, background: s.org.cor }} />
                ))}
              </span>
              <span className="block h-7 text-sm leading-7 text-tinta-2">{nomeMes(mes)}</span>
              <span
                aria-hidden
                className={cn(
                  "absolute bottom-[calc(100%+0.25rem)] z-[5] hidden w-52 gap-1 rounded-raio border border-linha bg-papel p-3 text-left text-sm shadow-sombra group-hover/mes:grid group-focus-visible/mes:grid",
                  i === 0 ? "left-0" : i === meses.length - 1 ? "right-0" : "left-1/2 -translate-x-1/2",
                )}
              >
                <b>{nomeMes(mes, "long")}</b>
                {visiveis.map((s) => <span key={s.org.id} className="flex justify-between"><NomeOrg org={s.org} /><b>{s.valores[i]}</b></span>)}
              </span>
            </button>
          ))}
        </div>
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer py-2 text-[0.9375rem] font-semibold text-acao-escura">Ver como tabela</summary>
        <div className={TABELA}>
          <table>
            <thead><tr><th>Organização</th>{meses.map((m) => <th key={m.getTime()} className="text-right!">{nomeMes(m)}</th>)}<th className="text-right!">Total</th></tr></thead>
            <tbody>
              {series.map((s) => (
                <tr key={s.org.id}>
                  <td><NomeOrg org={s.org} /></td>
                  {s.valores.map((v, i) => <td key={i} className="text-right tabular-nums">{v}</td>)}
                  <td className="text-right tabular-nums"><strong>{somar(s.valores)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}

function Funil({ etapas }: { etapas: EtapaFunil[] }) {
  return (
    <ul className="grid gap-3">
      {etapas.map((e) => (
        <li key={e.rotulo} className="grid grid-cols-[6rem_minmax(0,1fr)_2rem] items-center gap-3 text-[0.9375rem]">
          <span>{e.rotulo}</span>
          <span><span className="block h-5 min-w-0.5 rounded-r bg-[#43597f]" style={{ width: `${etapas[0].valor ? (e.valor / etapas[0].valor) * 100 : 0}%` }} /></span>
          <strong className="text-right tabular-nums">{e.valor}</strong>
        </li>
      ))}
    </ul>
  );
}

const carregar = async (r: Repositorio) => {
  const [rede, meuFunil] = await Promise.all([r.rede.indicadores(), r.rede.meuFunil()]);
  return { rede, meuFunil };
};

function ConteudoIndicadores({ rede: i, meuFunil }: { rede: DadosIndicadores; meuFunil: EtapaFunil[] }) {
  const org = useOrg();
  const minhas = somar(i.series.find((s) => s.org.id === org.id)?.valores ?? []);
  const resumo: [number, string, string][] = [
    [i.adocoesNoPeriodo, "adoções na rede em 6 meses", minhas ? `${minhas} da sua organização` : "A sua ainda não registrou"],
    [i.diasAteAdocao, "dias, em média, até a adoção", "Média dos 5 meses anteriores"],
    [i.naVitrine, "animais na vitrine agora", `${plural(i.esperandoMuito, "espera", "esperam")} há mais de 90 dias`],
  ];
  return (
    <>
      <Cabecalho titulo="Indicadores da rede" texto="Números somados de todas as organizações, sem dados pessoais. Histórico fictício de demonstração." />
      <dl className="mb-5 grid grid-cols-3 rounded-raio-g border border-linha bg-papel max-md:grid-cols-1 [&>div+div]:border-l [&>div+div]:border-linha max-md:[&>div+div]:border-t max-md:[&>div+div]:border-l-0">
        {resumo.map(([numero, rotulo, detalhe]) => (
          <div key={rotulo} className="flex flex-col p-5">
            <dt className="font-semibold">{rotulo}</dt>
            <dd className="-order-1 text-[2rem] leading-[1.1] font-bold tracking-[-0.02em]">{numero}</dd>
            <p className="text-[0.9375rem] text-tinta-2">{detalhe}</p>
          </div>
        ))}
      </dl>
      <section className={BLOCO}><h2 className={TITULO_BLOCO}>Adoções por mês</h2><Grafico meses={i.meses} series={i.series} /></section>
      <div className="mt-5 grid grid-cols-2 gap-5 max-xl:grid-cols-1">
        <section className={BLOCO}>
          <h2 className="mb-1 text-[1.0625rem]">Do interesse à adoção, na rede</h2>
          <p className="mb-4 text-sm text-tinta-2">Quantas solicitações chegaram a cada etapa.</p>
          <Funil etapas={i.funil} />
        </section>
        <section className={BLOCO}>
          <h2 className="mb-1 text-[1.0625rem]">Na sua organização</h2>
          <p className="mb-4 text-sm text-tinta-2">Mesmas etapas, só com os seus interessados.</p>
          {meuFunil[0].valor ? <Funil etapas={meuFunil} /> : <p className="text-tinta-2">Ainda sem interessados.</p>}
        </section>
      </div>
    </>
  );
}

export function Indicadores() {
  return <ComDados consulta={useConsulta(carregar)}>{(dados) => <ConteudoIndicadores {...dados} />}</ComDados>;
}
