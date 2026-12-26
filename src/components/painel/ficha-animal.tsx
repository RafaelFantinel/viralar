"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { Building2, HandHeart, House, MoveRight, Pencil, Sparkles, Trash2, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Carregando, EtiquetaNota, Foto, ICONE, IconeNivel, NomeOrg, Vazio } from "@/components/comum/exibicao";
import { Dialogo, useAberto } from "@/components/comum/dialogo";
import { OPCAO_NIVEL } from "@/components/comum/formulario";
import { useTituloDaPagina } from "@/components/comum/titulo";
import { useAcao, useConsulta } from "@/components/dados/provedor-dados";
import type { AnimalNoPainel } from "@/application/portas";
import { motivoParaNaoReceber, ocupacaoDoLar } from "@/domain/lares";
import { MARCA } from "@/domain/marca";
import { ENERGIAS, ETAPAS, EXPERIENCIAS, NIVEIS, PORTES, STATUS } from "@/domain/rotulos";
import { diasDesde, formatarData, plural, resumoAnimal, tempoAtras } from "@/domain/texto";
import type { Animal, Convivio, Lar, Nivel, OrganizacaoPublica } from "@/domain/tipos";
import { estaNaVitrine } from "@/domain/visibilidade";
import { DialogoAjuda } from "./ajuda";
import {
  BLOCO, ComDados, compatibilidade, LINHAS, LISTA_OPCOES, ListaMovimentos, NaoEncontrado, SeletorStatus, TITULO_BLOCO, useDadosPainel,
  useFocoAoMostrar, useMudarNivel, Voltar, type DadosPainel,
} from "./comum";

type Aba = "perfil" | "interessados" | "historico";
const ABAS: Record<Aba, string> = { perfil: "Perfil", interessados: "Interessados", historico: "Histórico" };

const convive = (v: Convivio) => (v === null ? "Não testado" : v ? "Sim" : "Não");

function explicarVisibilidade(a: Animal) {
  if (a.status === "adotado") return "Adotado: não aparece na vitrine nem na rede.";
  if (estaNaVitrine(a)) return "Está na vitrine pública agora.";
  if (a.nivel === "vitrine") return `Fora da vitrine enquanto estiver ${STATUS[a.status].toLowerCase()}. Volta quando ficar disponível.`;
  return `${NIVEIS[a.nivel].resumo}.`;
}

export function AbaPerfil({ animal: a }: { animal: Animal }) {
  const dados: [string, string][] = [
    ["Raça", a.raca], ["Porte", PORTES[a.porte]], ["Energia", ENERGIAS[a.energia]], ["Tempo sozinho", `Até ${a.horasSozinho} h`],
    ["Precisa de quintal", a.precisaQuintal ? "Sim" : "Não"], ["Tutor indicado", EXPERIENCIAS[a.experiencia]],
    ["Crianças", convive(a.criancas)], ["Cães", convive(a.caes)], ["Gatos", convive(a.gatos)],
    ["Castração", a.castrado ? "Feita" : "Pendente"], ["Vacinas", a.vacinado ? "Em dia" : "Pendentes"], ["Vermífugo", a.vermifugado ? "Em dia" : "Pendente"],
  ];
  return (
    <>
      <p className="mb-5 max-w-[65ch]">{a.historia || "Ainda sem história. Conte como ele chegou: ajuda quem está escolhendo."}</p>
      <dl className="grid grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] gap-x-6 gap-y-4">
        {dados.map(([titulo, valor]) => <div key={titulo}><dt className="text-sm text-tinta-2">{titulo}</dt><dd className="font-semibold">{valor}</dd></div>)}
      </dl>
    </>
  );
}

function AbaInteressados({ animal, dados }: { animal: Animal; dados: DadosPainel }) {
  const lista = dados.solicitacoes.filter((s) => s.animalId === animal.id)
    .map((s) => ({ s, nota: compatibilidade(s.perfil, animal, dados.organizacoes).nota }))
    .sort((x, y) => y.nota - x.nota);
  if (!lista.length) {
    return <Vazio icone={Users} titulo="Ninguém se interessou ainda" texto={estaNaVitrine(animal) ? "O animal já está na vitrine. Uma foto nova costuma ajudar." : "Só animais disponíveis e na vitrine recebem interessados."} />;
  }
  return (
    <ul className={LINHAS}>
      {lista.map(({ s, nota }) => (
        <li key={s.id}>
          <Link href={`/painel/interessados/${s.id}`} className="group/linha text-inherit no-underline">
            <strong className="group-hover/linha:underline">{s.nome}</strong>
            <small className="block text-sm text-tinta-2">{ETAPAS[s.etapa]}, chegou {tempoAtras(s.criadaEm)}</small>
          </Link>
          <EtiquetaNota nota={nota} />
        </li>
      ))}
    </ul>
  );
}

interface PropsLar { animal: Animal; lares: Lar[]; animais: Animal[]; aberto: boolean; aoMudar: (aberto: boolean) => void }

function DialogoLar({ animal, lares, animais, aberto, aoMudar }: PropsLar) {
  const agir = useAcao();
  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const larId = String(new FormData(e.currentTarget).get("lar") ?? "") || null;
    if (larId === animal.larId) { aoMudar(false); return; }
    if ((await agir((r) => r.animais.moverParaLar(animal.id, larId), `${animal.nome} mudou de lugar.`)).ok) aoMudar(false);
  }
  return (
    <Dialogo aberto={aberto} aoMudar={aoMudar} titulo={`Mudar ${animal.nome} de lugar`} confirmar="Confirmar mudança" aoEnviar={enviar}>
      <fieldset>
        <legend className="sr-only">Novo lugar</legend>
        <div className={LISTA_OPCOES}>
          <label className={OPCAO_NIVEL}>
            <input type="radio" name="lar" value="" defaultChecked={!animal.larId} />
            <Building2 className={cn(ICONE, "text-tinta-2")} aria-hidden />
            <span><strong className="text-[0.9375rem] font-semibold">Sede</strong><small className="block text-sm leading-[1.3] text-tinta-2">Sem lar temporário</small></span>
          </label>
          {lares.map((l) => {
            const motivo = motivoParaNaoReceber(l, animal, animais);
            const livres = l.capacidade - ocupacaoDoLar(l, animais);
            return (
              <label key={l.id} className={OPCAO_NIVEL}>
                <input type="radio" name="lar" value={l.id} defaultChecked={animal.larId === l.id} disabled={Boolean(motivo)} />
                <House className={cn(ICONE, "text-tinta-2")} aria-hidden />
                <span>
                  <strong className="text-[0.9375rem] font-semibold">{l.nome}</strong>
                  <small className="block text-sm leading-[1.3] text-tinta-2">{motivo || `${plural(livres, "vaga livre", "vagas livres")}, ${l.bairro}`}</small>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
    </Dialogo>
  );
}

function Controles({ animal, dados }: { animal: Animal; dados: DadosPainel }) {
  const mudarNivel = useMudarNivel();
  const lar = useAberto();
  const adotado = animal.status === "adotado";
  return (
    <aside className="grid content-start gap-5">
      <section className={BLOCO}>
        <h2 className={TITULO_BLOCO}>Disponibilidade</h2>
        <SeletorStatus animal={animal} className="min-h-11 w-full" />
        <h2 className={cn(TITULO_BLOCO, "mt-6")}>Quem pode ver</h2>
        {!adotado && (
          <fieldset>
            <legend className="sr-only">Quem pode ver {animal.nome}</legend>
            <div className={LISTA_OPCOES}>
              {(Object.entries(NIVEIS) as [Nivel, (typeof NIVEIS)[Nivel]][]).map(([valor, n]) => (
                <label key={valor} className={OPCAO_NIVEL}>
                  <input type="radio" name={`nivel-${animal.id}`} value={valor} checked={animal.nivel === valor} onChange={() => mudarNivel(animal, valor)} />
                  <IconeNivel nivel={valor} className={cn(ICONE, "text-tinta-2")} />
                  <span><strong className="text-[0.9375rem] font-semibold">{n.rotulo}</strong><small className="block text-sm leading-[1.3] text-tinta-2">{n.resumo}</small></span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <p className="mt-3 text-sm text-tinta-2">{explicarVisibilidade(animal)}</p>
        {estaNaVitrine(animal) && <Link className="text-sm" href={`/animais/${animal.id}`}>Abrir página pública</Link>}
      </section>
      {!adotado && (
        <section className={BLOCO}>
          <h2 className={TITULO_BLOCO}>Onde está</h2>
          <p>{dados.lares.find((l) => l.id === animal.larId)?.nome ?? "Na sede"}</p>
          <Button className="mt-3 w-full" onClick={lar.abrir}><MoveRight aria-hidden />Mudar de lugar</Button>
          <DialogoLar animal={animal} lares={dados.lares} animais={dados.animais} aberto={lar.aberto} aoMudar={lar.setAberto} />
        </section>
      )}
    </aside>
  );
}

function DialogoExcluir({ animal, aberto, aoMudar }: { animal: Animal; aberto: boolean; aoMudar: (aberto: boolean) => void }) {
  const agir = useAcao();
  const router = useRouter();
  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if ((await agir((r) => r.animais.excluirAnimal(animal.id), `Cadastro de ${animal.nome} excluído.`)).ok) router.push("/painel/animais");
  }
  return (
    <Dialogo aberto={aberto} aoMudar={aoMudar} titulo={`Excluir ${animal.nome}?`} confirmar="Excluir cadastro" perigo aoEnviar={enviar}>
      <p>O histórico e os interessados de {animal.nome} também serão apagados. Se ele foi adotado, registre a adoção em vez de excluir.</p>
    </Dialogo>
  );
}

const FOTO_TOPO = "size-44 flex-none rounded-raio-g object-cover";
const TOPO = "mb-6 flex items-center gap-6 max-md:flex-col max-md:items-start";

function FichaPropria({ animal, dados }: { animal: Animal; dados: DadosPainel }) {
  const [aba, setAba] = useState<Aba>("perfil");
  const excluir = useAberto();
  const titulo = useFocoAoMostrar<HTMLHeadingElement>();
  const historico = dados.movimentacoes.filter((m) => m.animalId === animal.id).sort((x, y) => y.data - x.data);
  return (
    <>
      <Voltar href="/painel/animais">Animais</Voltar>
      <div className={TOPO}>
        <Foto animal={animal} preguicosa={false} tamanhos="176px" className={FOTO_TOPO} />
        <div>
          <h1 ref={titulo} tabIndex={-1} className="text-[2.25rem] outline-0">{animal.nome}</h1>
          <p>{resumoAnimal(animal)}</p>
          <p className="text-tinta-2">No cadastro desde {formatarData(animal.cadastradoEm)}, {plural(diasDesde(animal.cadastradoEm), "dia", "dias")}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link className={buttonVariants()} href={`/painel/animais/${animal.id}/editar`}><Pencil aria-hidden />Editar cadastro</Link>
            {estaNaVitrine(animal) && <Link className={buttonVariants()} href={`/painel/compatibilidade?animal=${animal.id}`}><Sparkles aria-hidden />Quem combina</Link>}
            <Button variant="discreto" className="text-vermelho" onClick={excluir.abrir}><Trash2 aria-hidden />Excluir</Button>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_20rem] items-start gap-5 max-xl:grid-cols-1">
        <section className={BLOCO}>
          <div role="group" aria-label="Seções da ficha" className="-mt-2 mb-5 flex gap-6 border-b border-linha">
            {(Object.entries(ABAS) as [Aba, string][]).map(([valor, rotulo]) => (
              <button
                key={valor}
                type="button"
                aria-pressed={aba === valor}
                onClick={() => setAba(valor)}
                className="-mb-px border-0 border-b-2 border-transparent bg-transparent py-3 font-semibold text-tinta-2 hover:text-tinta aria-pressed:border-acao aria-pressed:text-tinta"
              >
                {rotulo}
              </button>
            ))}
          </div>
          {aba === "perfil" && <AbaPerfil animal={animal} />}
          {aba === "interessados" && <AbaInteressados animal={animal} dados={dados} />}
          {aba === "historico" && <ListaMovimentos lista={historico} animais={dados.animais} compacta />}
        </section>
        <Controles animal={animal} dados={dados} />
      </div>
      <DialogoExcluir animal={animal} aberto={excluir.aberto} aoMudar={excluir.setAberto} />
    </>
  );
}

/** Parceiros da rede veem o animal, mas não a gestão dele. */
function FichaDeParceiro({ animal, dona }: { animal: Animal; dona: OrganizacaoPublica }) {
  const ajuda = useAberto();
  const titulo = useFocoAoMostrar<HTMLHeadingElement>();
  return (
    <>
      <Voltar href="/painel/rede">Rede</Voltar>
      <div className={TOPO}>
        <Foto animal={animal} preguicosa={false} tamanhos="176px" className={FOTO_TOPO} />
        <div>
          <h1 ref={titulo} tabIndex={-1} className="text-[2.25rem] outline-0">{animal.nome}</h1>
          <p>{resumoAnimal(animal)}</p>
          <p><NomeOrg org={dona} /></p>
          <Button variant="primario" className="mt-4" onClick={ajuda.abrir}><HandHeart aria-hidden />Oferecer ajuda</Button>
        </div>
      </div>
      <section className={BLOCO}><AbaPerfil animal={animal} /></section>
      <DialogoAjuda animal={animal} dona={dona} aberto={ajuda.aberto} aoMudar={ajuda.setAberto} />
    </>
  );
}

function Ficha({ visto, dados }: { visto: AnimalNoPainel | undefined; dados: DadosPainel }) {
  useTituloDaPagina(visto ? `${visto.animal.nome} | ${MARCA}` : undefined);
  if (!visto) return <NaoEncontrado />;
  return visto.tipo === "proprio" ? <FichaPropria animal={visto.animal} dados={dados} /> : <FichaDeParceiro animal={visto.animal} dona={visto.org} />;
}

function FichaPeloId({ id }: { id: string }) {
  const painel = useDadosPainel();
  const visto = useConsulta((r) => r.animais.animalNoPainel(id), [id]);
  return (
    <ComDados consulta={visto}>
      {(achado) => <ComDados consulta={painel}>{(dados) => <Ficha visto={achado} dados={dados} />}</ComDados>}
    </ComDados>
  );
}

function FichaPelaRota() {
  return <FichaPeloId id={useParams<{ id: string }>().id} />;
}

export function FichaAnimal() {
  return <Suspense fallback={<Carregando />}><FichaPelaRota /></Suspense>;
}
