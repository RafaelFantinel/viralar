"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { Check, Info, PawPrint, Sparkles } from "lucide-react";
import { encontrarEsquema, perfilEsquema } from "@/application/esquemas";
import type { Repositorio } from "@/application/portas";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Carregando, EtiquetaNota, ICONE, TONS_TEXTO, Vazio } from "@/components/comum/exibicao";
import { Campo, ENTRADA, focarPrimeiroErro, SELETOR } from "@/components/comum/formulario";
import { useAcao, useConsulta } from "@/components/dados/provedor-dados";
import { PORTES } from "@/domain/rotulos";
import { motivosDoPar, sugerirPares, type Par } from "@/domain/sugestoes";
import { plural } from "@/domain/texto";
import type { Animal, OrganizacaoPublica, Perfil } from "@/domain/tipos";
import { CamposPerfil } from "./campos-perfil";
import { CartaoPublico } from "./cartao-publico";
import { guardarPerfil, lerPerfilSalvo } from "./perfil-salvo";

type EntradaEncontrar = z.input<typeof encontrarEsquema>;

const PROCURA = { cao: "Um cão", gato: "Um gato" } as const;

interface DadosEncontrar { animais: Animal[]; organizacoes: OrganizacaoPublica[]; favoritos: string[] }

const carregar = async (r: Repositorio): Promise<DadosEncontrar> => {
  const [animais, organizacoes, favoritos] = await Promise.all([r.vitrine.vitrine(), r.vitrine.organizacoes(), r.vitrine.favoritos()]);
  return { animais, organizacoes, favoritos };
};

function valoresIniciais(salvo: Partial<Perfil>): EntradaEncontrar {
  return {
    perfil: {
      especie: salvo.especie ?? "", porte: salvo.porte ?? "", cidade: salvo.cidade ?? "", moradia: salvo.moradia as Perfil["moradia"],
      horasSozinho: salvo.horasSozinho as number, energia: salvo.energia as Perfil["energia"], experiencia: salvo.experiencia as Perfil["experiencia"],
      criancas: Boolean(salvo.criancas), caes: Boolean(salvo.caes), gatos: Boolean(salvo.gatos),
    },
  };
}

function Motivos({ par }: { par: Par }) {
  const { fortes, atencao } = motivosDoPar(par.criterios);
  return (
    <div className="mt-3 grid justify-items-start gap-2">
      <EtiquetaNota nota={par.nota} />
      <ul className="grid gap-1 text-sm">
        {fortes.map((c) => <li key={c.nome} className="flex gap-2"><Check className={cn(ICONE, "mt-[0.2em]", TONS_TEXTO.verde)} aria-hidden />{c.texto}</li>)}
        {atencao && <li className="flex gap-2"><Info className={cn(ICONE, "mt-[0.2em]", TONS_TEXTO.ambar)} aria-hidden />{atencao.texto}</li>}
      </ul>
    </div>
  );
}

function Resultado({ perfil, dados }: { perfil: Perfil | null; dados: DadosEncontrar }) {
  const agir = useAcao();
  const sugestoes = useMemo(() => (perfil ? sugerirPares(perfil, dados.animais, dados.organizacoes) : null), [perfil, dados]);
  if (!sugestoes) return <Vazio icone={Sparkles} titulo="As sugestões aparecem aqui" texto="Preencha moradia, tempo sozinho, ritmo e experiência. Cada sugestão vem com o motivo." />;
  const { pares, fora } = sugestoes;
  if (!pares.length) {
    return <Vazio icone={PawPrint} titulo="Ninguém se encaixa agora" texto="Os animais disponíveis não convivem bem com quem já mora na sua casa. Tente outra espécie ou volte em alguns dias." />;
  }
  const orgPorId = Object.fromEntries(dados.organizacoes.map((o) => [o.id, o]));
  return (
    <>
      <h2>{plural(pares.length, "sugestão", "sugestões")} para você</h2>
      <p className="mt-1 mb-5 text-tinta-2">
        {fora > 0 && `${plural(fora, "animal ficou", "animais ficaram")} de fora porque não se ${fora === 1 ? "dá" : "dão"} bem com quem já vive na casa. `}
        Em caso de empate, quem espera há mais tempo aparece antes.
      </p>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(16rem,100%),1fr))] gap-6">
        {pares.map((par) => (
          <CartaoPublico
            key={par.animal.id}
            animal={par.animal}
            org={orgPorId[par.animal.orgId]}
            favorito={dados.favoritos.includes(par.animal.id)}
            aoFavoritar={(a) => agir((r) => r.vitrine.alternarFavorito(a.id))}
            extra={<Motivos par={par} />}
          />
        ))}
      </div>
    </>
  );
}

function FormularioEncontrar({ dados }: { dados: DadosEncontrar }) {
  const [salvo] = useState(lerPerfilSalvo);
  const area = useRef<HTMLElement>(null);
  const { register, control, handleSubmit, formState: { errors } } = useForm<EntradaEncontrar>({
    resolver: zodResolver(encontrarEsquema),
    defaultValues: valoresIniciais(salvo),
    shouldFocusError: false,
  });
  // Como no protótipo, a lista se recalcula a cada mudança assim que as respostas obrigatórias estão completas.
  const respostas = useWatch({ control, name: "perfil" });
  const lido = perfilEsquema.safeParse(respostas);
  const perfil = lido.success ? (lido.data as Perfil) : null;
  const chave = perfil ? JSON.stringify(perfil) : "";
  const perfilEstavel = useMemo(() => (chave ? (JSON.parse(chave) as Perfil) : null), [chave]);

  useEffect(() => { if (perfilEstavel) guardarPerfil(perfilEstavel); }, [perfilEstavel]);

  const aoEnviar = (e: React.FormEvent<HTMLFormElement>) => {
    const formulario = e.currentTarget;
    return handleSubmit(() => area.current?.scrollIntoView({ block: "nearest" }), () => focarPrimeiroErro(formulario))(e);
  };

  return (
    <div className="grid grid-cols-[20rem_minmax(0,1fr)] items-start gap-10 max-lg:grid-cols-1 max-lg:gap-8">
      <form noValidate onSubmit={aoEnviar} className="grid gap-3 rounded-raio-g bg-fundo p-5">
        <div className="grid grid-cols-1 gap-4">
          <Campo rotulo="Procuro">
            {(c) => (
              <select {...c} className={SELETOR} {...register("perfil.especie")}>
                <option value="">Cão ou gato, tanto faz</option>
                {Object.entries(PROCURA).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
              </select>
            )}
          </Campo>
          <Campo rotulo="Porte">
            {(c) => (
              <select {...c} className={SELETOR} {...register("perfil.porte")}>
                <option value="">Qualquer porte</option>
                {Object.entries(PORTES).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
              </select>
            )}
          </Campo>
          <CamposPerfil register={register} erros={errors.perfil} />
          <Campo rotulo="Cidade (opcional)" erro={errors.perfil?.cidade}>
            {(c) => <input {...c} className={ENTRADA} maxLength={80} {...register("perfil.cidade")} />}
          </Campo>
        </div>
        <Button type="submit" variant="primario" className="mt-2 w-full">Ver quem combina</Button>
      </form>
      <section ref={area} aria-live="polite">
        <Resultado perfil={perfilEstavel} dados={dados} />
      </section>
    </div>
  );
}

export function Encontrar() {
  const consulta = useConsulta(carregar);
  return (
    <div className="limite pt-6 pb-20">
      <header className="mb-8">
        <h1 className="text-[2.25rem] tracking-[-0.025em]">Quem combina com a sua rotina?</h1>
        <p className="mt-2 max-w-[62ch] text-tinta-2">Responda sobre a casa e veja a lista mudar. As respostas ficam só neste navegador até você decidir enviar um interesse.</p>
      </header>
      {consulta.carregando && <Carregando />}
      {consulta.erro && <p role="alert" className="text-vermelho">{consulta.erro}</p>}
      {consulta.dados && <FormularioEncontrar dados={consulta.dados} />}
    </div>
  );
}
