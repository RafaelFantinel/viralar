"use client";

import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Erro do react-hook-form ou mensagem pronta. */
export type ErroCampo = { message?: string } | string;

export const ENTRADA = "campo-texto";
export const SELETOR = "campo-texto seta-select";
export const AREA = "campo-texto min-h-[6.5rem] resize-y";
export const GRADE_CAMPOS = "grid grid-cols-2 gap-5 max-sm:grid-cols-1";
export const LARGO = "col-span-full";
export const ROTULO = "mb-1.5 block text-[0.9375rem] font-semibold";

/** Ids gerados por instância: páginas escondidas continuam no DOM e não podem repetir ids. */
export interface PropsControle { id: string; "aria-invalid"?: true; "aria-describedby"?: string }

interface PropsCampo {
  rotulo: ReactNode;
  erro?: ErroCampo;
  dica?: ReactNode;
  className?: string;
  children: (controle: PropsControle) => ReactNode;
}

const textoDoErro = (erro?: ErroCampo) => (typeof erro === "string" ? erro : erro?.message);

export function MensagemErro({ id, erro, className }: { id?: string; erro?: ErroCampo; className?: string }) {
  const texto = textoDoErro(erro);
  return texto ? <p id={id} className={cn("mt-1.5 text-sm font-medium text-vermelho", className)}>{texto}</p> : null;
}

export function Campo({ rotulo, erro, dica, className, children }: PropsCampo) {
  const id = useId();
  const texto = textoDoErro(erro);
  const descricao = [dica && `${id}-dica`, texto && `${id}-erro`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className={ROTULO}>{rotulo}</label>
      {children({ id, "aria-invalid": texto ? true : undefined, "aria-describedby": descricao })}
      {dica && <p id={`${id}-dica`} className="mt-1.5 text-sm text-tinta-2">{dica}</p>}
      <MensagemErro id={`${id}-erro`} erro={erro} />
    </div>
  );
}

interface PropsGrupo { legenda: ReactNode; erro?: ErroCampo; className?: string; legendaOculta?: boolean; children: ReactNode }

export function GrupoCampos({ legenda, erro, className, legendaOculta, children }: PropsGrupo) {
  return (
    <fieldset className={className}>
      <legend className={legendaOculta ? "sr-only" : ROTULO}>{legenda}</legend>
      {children}
      <MensagemErro erro={erro} />
    </fieldset>
  );
}

/** Caixa de marcar com cara de etiqueta (.ficha). */
export const FICHA = "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-raio border border-linha-forte bg-papel px-3.5 py-1.5 font-medium hover:border-tinta has-checked:border-acao has-checked:bg-acao-suave foco-dentro";
/** Opção com borda e descrição (.opcao-nivel). */
export const OPCAO_NIVEL = "flex cursor-pointer items-center gap-3 rounded-raio border border-linha-media px-3 py-2.5 hover:border-linha-forte has-checked:border-acao has-checked:bg-acao-suave has-disabled:cursor-not-allowed has-disabled:border-linha has-disabled:bg-fundo has-disabled:text-tinta-2 foco-dentro";
/** Opção grande do cadastro (.opcao-cartao). */
export const OPCAO_CARTAO = "flex cursor-pointer items-start gap-2.5 rounded-raio border border-linha-forte p-3.5 has-checked:border-acao has-checked:bg-acao-suave foco-dentro [&_input]:mt-[0.2rem]";
/** Caixa de marcar com texto ao lado (.opcao-linha). */
export const OPCAO_LINHA = "grid cursor-pointer grid-cols-[auto_1fr] items-start gap-x-2.5 gap-y-1 [&_input]:mt-[0.2rem]";

/**
 * Leva o foco ao primeiro campo com erro na ordem da página, como no protótipo.
 * Usar com `shouldFocusError: false`: o react-hook-form foca pela ordem de registro, que pode não ser a visual.
 * Espera um quadro porque o aria-invalid só aparece depois que os erros renderizam.
 */
export function focarPrimeiroErro(formulario: HTMLFormElement | null) {
  requestAnimationFrame(() => formulario?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalido="true"]')?.focus());
}
