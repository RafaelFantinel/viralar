"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useLayoutEffect, useState, type DragEvent } from "react";
import { useForm, type Resolver, type UseFormRegister } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { Camera, X } from "lucide-react";
import { formularioAnimalEsquema, formularioAnimalNovoEsquema, MAXIMO_FOTOS } from "@/application/esquemas";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Carregando, Etiqueta } from "@/components/comum/exibicao";
import { AREA, Campo, ENTRADA, FICHA, focarPrimeiroErro, GRADE_CAMPOS, LARGO, SELETOR, type ErroCampo } from "@/components/comum/formulario";
import { useTituloDaPagina } from "@/components/comum/titulo";
import { useAcao, useAvisador, useConsulta } from "@/components/dados/provedor-dados";
import { comoNumero } from "@/components/publico/campos-perfil";
import { MARCA } from "@/domain/marca";
import { ENERGIAS, ESPECIES, EXPERIENCIAS, NIVEIS, PORTES, SEXOS, STATUS_MANUAIS } from "@/domain/rotulos";
import type { Animal, Convivio, Nivel } from "@/domain/tipos";
import { estaNaVitrine } from "@/domain/visibilidade";
import { BLOCO, Cabecalho, ComOrg, NaoEncontrado, TITULO_BLOCO, useOrg, Voltar } from "./comum";
import { AVISO_LEITURA, escolherArquivos, reduzirFoto, tornarCapa, TIPOS_FOTO } from "./fotos";

type Entrada = z.input<typeof formularioAnimalNovoEsquema>;
type Saida = z.output<typeof formularioAnimalNovoEsquema>;
type Opcoes = Record<string, string>;

const CONVIVIO: Opcoes = { sim: "Sim", nao: "Não", "": "Não testado" };
const AGUENTA_SOZINHO: Opcoes = { 2: "Até 2 h", 4: "Até 4 h", 6: "Até 6 h", 8: "Até 8 h", 10: "Mais de 8 h" };
const NIVEIS_COM_RESUMO: Opcoes = Object.fromEntries(Object.entries(NIVEIS).map(([v, n]) => [v, `${n.rotulo}: ${n.resumo.toLowerCase()}`]));
const NUMERICOS = new Set(["energia", "horasSozinho", "experiencia"]);
const deConvivio = (v: Convivio) => (v === true ? "sim" : v === false ? "nao" : "");

function valoresIniciais(animal: Animal | undefined, nivelPadrao: Nivel): Entrada {
  return {
    nome: animal?.nome ?? "", raca: animal?.raca ?? "SRD", historia: animal?.historia ?? "",
    especie: animal?.especie as Entrada["especie"], sexo: animal?.sexo as Entrada["sexo"], porte: animal?.porte as Entrada["porte"],
    idadeMeses: animal?.idadeMeses as number,
    energia: animal?.energia ?? 2, horasSozinho: animal?.horasSozinho ?? 6, experiencia: animal?.experiencia ?? 0,
    criancas: deConvivio(animal?.criancas ?? null), caes: deConvivio(animal?.caes ?? null), gatos: deConvivio(animal?.gatos ?? null),
    precisaQuintal: animal?.precisaQuintal ?? false, castrado: animal?.castrado ?? false, vacinado: animal?.vacinado ?? false, vermifugado: animal?.vermifugado ?? false,
    fotos: animal?.fotos ?? [], status: "disponivel", nivel: nivelPadrao,
  };
}

interface PropsSeletor { nome: keyof Entrada; rotulo: string; opcoes: Opcoes; vazio?: string; register: UseFormRegister<Entrada>; erro?: ErroCampo }

function Seletor({ nome, rotulo, opcoes, vazio, register, erro }: PropsSeletor) {
  return (
    <Campo rotulo={rotulo} erro={erro}>
      {(c) => (
        <select {...c} className={SELETOR} {...register(nome, NUMERICOS.has(nome) ? { setValueAs: comoNumero } : {})}>
          {vazio && <option value="">{vazio}</option>}
          {Object.entries(opcoes).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
        </select>
      )}
    </Campo>
  );
}

function Fotos({ fotos, aoMudar }: { fotos: string[]; aoMudar: (atualizar: (fotos: string[]) => string[]) => void }) {
  const avisador = useAvisador();
  const [sobre, setSobre] = useState(false);
  async function receber(arquivos: File[]) {
    const { aceitos, avisos } = escolherArquivos(arquivos, fotos.length);
    avisos.forEach((a) => avisador.erro(a));
    const lidas = await Promise.allSettled(aceitos.map(reduzirFoto));
    if (lidas.some((l) => l.status === "rejected")) avisador.erro(AVISO_LEITURA);
    const novas = lidas.flatMap((l) => (l.status === "fulfilled" ? [l.value] : []));
    aoMudar((atuais) => [...atuais, ...novas].slice(0, MAXIMO_FOTOS));
  }
  const arrastar = (e: DragEvent<HTMLLabelElement>, entrando: boolean) => { e.preventDefault(); setSobre(entrando); };
  return (
    <section className={BLOCO}>
      <h2 className={TITULO_BLOCO}>Fotos</h2>
      {fotos.length > 0 && (
        <ul className="mb-4 grid grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-3">
          {fotos.map((foto, i) => (
            <li key={`${i}-${foto.slice(-24)}`} className="relative grid justify-items-start gap-2">
              {/* Imagem recém-escolhida (data URL) ou já reduzida no servidor: o otimizador não ajuda aqui. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={foto} alt={`Foto ${i + 1}`} className="aspect-square w-full rounded-raio object-cover" />
              {i === 0 ? <Etiqueta>Capa</Etiqueta> : <Button size="sm" className="px-2.5 text-sm" onClick={() => aoMudar((atuais) => tornarCapa(atuais, i))}>Usar como capa</Button>}
              <Button variant="icone" className="absolute top-1.5 right-1.5 bg-papel" aria-label={`Remover foto ${i + 1}`} onClick={() => aoMudar((atuais) => atuais.filter((_, j) => j !== i))}><X aria-hidden /></Button>
            </li>
          ))}
        </ul>
      )}
      <label
        hidden={fotos.length >= MAXIMO_FOTOS}
        onDragOver={(e) => arrastar(e, true)}
        onDragLeave={(e) => arrastar(e, false)}
        onDrop={(e) => { arrastar(e, false); receber([...e.dataTransfer.files]); }}
        className={cn("grid cursor-pointer justify-items-center gap-1 rounded-raio border border-dashed border-linha-forte p-7 text-center hover:border-acao hover:bg-acao-suave foco-dentro", sobre && "border-acao bg-acao-suave")}
      >
        <Camera className="size-7 text-tinta-2" aria-hidden />
        <span><strong>Escolher fotos</strong> ou arrastar para cá</span>
        <small className="text-sm text-tinta-2">JPG, PNG ou WebP, até {MAXIMO_FOTOS}. A primeira vira a capa.</small>
        <input className="sr-only" type="file" accept={TIPOS_FOTO.join(",")} multiple onChange={(e) => { receber([...(e.target.files ?? [])]); e.target.value = ""; }} />
      </label>
    </section>
  );
}

function FormularioAnimal({ animal }: { animal?: Animal }) {
  const org = useOrg();
  const agir = useAcao();
  const router = useRouter();
  const novo = !animal;
  const [fotos, setFotos] = useState(animal?.fotos ?? []);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Entrada, unknown, Saida>({
    resolver: (novo ? zodResolver(formularioAnimalNovoEsquema) : zodResolver(formularioAnimalEsquema)) as unknown as Resolver<Entrada, unknown, Saida>,
    defaultValues: valoresIniciais(animal, org.nivelPadrao),
    shouldFocusError: false,
  });
  const voltarPara = animal ? `/painel/animais/${animal.id}` : "/painel/animais";

  async function aoValidar(dados: Saida) {
    const campos = { ...dados, fotos };
    const sucesso = animal ? "Alterações salvas." : estaNaVitrine(campos) ? `${campos.nome} já está na vitrine.` : `${campos.nome} foi cadastrado.`;
    // Na edição o esquema do formulário não tem status nem compartilhamento: eles mudam pela ficha.
    const resposta = animal
      ? await agir(async (r) => { await r.animais.editarAnimal(animal.id, campos); return animal.id; }, sucesso)
      : await agir((r) => r.animais.salvarAnimal(campos), sucesso);
    if (resposta.ok) router.push(`/painel/animais/${resposta.resultado}`);
  }

  const reg = { register };
  return (
    <>
      <Voltar href={voltarPara}>{animal ? animal.nome : "Animais"}</Voltar>
      <Cabecalho titulo={animal ? `Editar ${animal.nome}` : "Cadastrar animal"} />
      <form noValidate className="grid max-w-[56rem] content-start gap-5" onSubmit={(e) => { const f = e.currentTarget; return handleSubmit(aoValidar, () => focarPrimeiroErro(f))(e); }}>
        <Fotos fotos={fotos} aoMudar={setFotos} />
        <section className={BLOCO}>
          <h2 className={TITULO_BLOCO}>Identificação</h2>
          <div className={GRADE_CAMPOS}>
            <Campo rotulo="Nome" erro={errors.nome}>{(c) => <input {...c} className={ENTRADA} maxLength={40} {...register("nome")} />}</Campo>
            <Campo rotulo="Raça ou mistura" erro={errors.raca}>{(c) => <input {...c} className={ENTRADA} maxLength={60} {...register("raca")} />}</Campo>
            <Seletor {...reg} nome="especie" rotulo="Espécie" opcoes={ESPECIES} vazio="Escolha" erro={errors.especie} />
            <Seletor {...reg} nome="sexo" rotulo="Sexo" opcoes={SEXOS} vazio="Escolha" erro={errors.sexo} />
            <Seletor {...reg} nome="porte" rotulo="Porte" opcoes={PORTES} vazio="Escolha" erro={errors.porte} />
            <Campo rotulo="Idade aproximada, em meses" erro={errors.idadeMeses}>
              {(c) => <input {...c} type="number" inputMode="numeric" min={0} max={360} className={ENTRADA} {...register("idadeMeses", { setValueAs: comoNumero })} />}
            </Campo>
            <Campo rotulo="História" erro={errors.historia} className={LARGO}>{(c) => <textarea {...c} className={AREA} maxLength={800} {...register("historia")} />}</Campo>
          </div>
        </section>
        <section className={BLOCO}>
          <h2 className="mb-1 text-[1.0625rem]">Convivência e rotina</h2>
          <p className="mb-4 text-tinta-2">Estas respostas alimentam a compatibilidade. Se não testou, deixe assim: é melhor do que chutar.</p>
          <div className="mb-5 grid grid-cols-3 gap-5 max-md:grid-cols-1">
            <Seletor {...reg} nome="criancas" rotulo="Convive com crianças" opcoes={CONVIVIO} />
            <Seletor {...reg} nome="caes" rotulo="Convive com cães" opcoes={CONVIVIO} />
            <Seletor {...reg} nome="gatos" rotulo="Convive com gatos" opcoes={CONVIVIO} />
            <Seletor {...reg} nome="energia" rotulo="Energia" opcoes={ENERGIAS} />
            <Seletor {...reg} nome="horasSozinho" rotulo="Aguenta ficar sozinho" opcoes={AGUENTA_SOZINHO} />
            <Seletor {...reg} nome="experiencia" rotulo="Tutor indicado" opcoes={EXPERIENCIAS} />
          </div>
          <div className="flex flex-wrap gap-2"><label className={FICHA}><input type="checkbox" {...register("precisaQuintal")} />Precisa de quintal</label></div>
        </section>
        <section className={BLOCO}>
          <h2 className={TITULO_BLOCO}>Saúde</h2>
          <div className="flex flex-wrap gap-2">
            <label className={FICHA}><input type="checkbox" {...register("castrado")} />Castrado</label>
            <label className={FICHA}><input type="checkbox" {...register("vacinado")} />Vacinas em dia</label>
            <label className={FICHA}><input type="checkbox" {...register("vermifugado")} />Vermifugado</label>
          </div>
        </section>
        {novo && (
          <section className={BLOCO}>
            <h2 className={TITULO_BLOCO}>Disponibilidade</h2>
            <div className={GRADE_CAMPOS}>
              <Seletor {...reg} nome="status" rotulo="Status" opcoes={STATUS_MANUAIS} erro={errors.status} />
              <Seletor {...reg} nome="nivel" rotulo="Quem pode ver" opcoes={NIVEIS_COM_RESUMO} erro={errors.nivel} />
            </div>
          </section>
        )}
        <div className="sticky bottom-0 flex justify-end gap-2 border-t border-linha bg-fundo py-3.5">
          <Link className={buttonVariants()} href={voltarPara}>Cancelar</Link>
          <Button type="submit" variant="primario" disabled={isSubmitting}>{animal ? "Salvar alterações" : "Cadastrar animal"}</Button>
        </div>
      </form>
    </>
  );
}

/** Recria o formulário cada vez que a tela volta a aparecer: sem isso, um cadastro já enviado reapareceria preenchido. */
function useGeracao() {
  const [geracao, setGeracao] = useState(0);
  useLayoutEffect(() => () => setGeracao((g) => g + 1), []);
  return geracao;
}

export function NovoAnimal() {
  const geracao = useGeracao();
  return <ComOrg>{() => <FormularioAnimal key={geracao} />}</ComOrg>;
}

function EditarPeloId({ id }: { id: string }) {
  const geracao = useGeracao();
  const consulta = useConsulta((r) => r.animais.animalNoPainel(id), [id]);
  const animal = consulta.dados?.tipo === "proprio" ? consulta.dados.animal : undefined;
  useTituloDaPagina(animal ? `Editar ${animal.nome} | ${MARCA}` : undefined);
  if (consulta.carregando) return <Carregando />;
  if (consulta.erro !== undefined) return <p role="alert" className="text-vermelho">{consulta.erro}</p>;
  if (!animal) return <NaoEncontrado />;
  return <ComOrg>{() => <FormularioAnimal key={`${animal.id}-${geracao}`} animal={animal} />}</ComOrg>;
}

function EditarPelaRota() {
  return <EditarPeloId id={useParams<{ id: string }>().id} />;
}

export function EditarAnimal() {
  return <Suspense fallback={<Carregando />}><EditarPelaRota /></Suspense>;
}
