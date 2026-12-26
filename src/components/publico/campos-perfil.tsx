"use client";

import type { UseFormRegisterReturn } from "react-hook-form";
import { Baby, Cat, Dog } from "lucide-react";
import { Campo, FICHA, GrupoCampos, LARGO, SELETOR, type ErroCampo } from "@/components/comum/formulario";
import { ICONE } from "@/components/comum/exibicao";
import { EXPERIENCIAS, HORAS_SOZINHO, MORADIAS, RITMOS_DA_CASA } from "@/domain/rotulos";
import type { Perfil } from "@/domain/tipos";

type CaminhoPerfil = `perfil.${keyof Perfil}`;

/** O `register` de qualquer formulário que guarde as respostas de rotina em `perfil`. */
export type RegistrarPerfil = (caminho: CaminhoPerfil, opcoes?: { setValueAs?: (valor: unknown) => unknown }) => UseFormRegisterReturn;

// Selects devolvem texto; o esquema espera número, e "Escolha" (vazio) vira ausente para mostrar a mensagem certa.
export const comoNumero = (valor: unknown) => (valor === "" || valor === undefined || valor === null ? undefined : Number(valor));

const SELETORES = [
  ["moradia", "Onde você mora", MORADIAS, false],
  ["horasSozinho", "Tempo que o animal ficaria sozinho por dia", HORAS_SOZINHO, true],
  ["energia", "Ritmo da casa", RITMOS_DA_CASA, true],
  ["experiencia", "Experiência com animais", EXPERIENCIAS, true],
] as const;

const MORADORES = [["criancas", "Crianças", Baby], ["caes", "Cães", Dog], ["gatos", "Gatos", Cat]] as const;

interface PropsCamposPerfil {
  register: RegistrarPerfil;
  erros?: Partial<Record<keyof Perfil, ErroCampo>>;
}

export function CamposPerfil({ register, erros }: PropsCamposPerfil) {
  return (
    <>
      {SELETORES.map(([campo, rotulo, opcoes, numerico]) => (
        <Campo key={campo} rotulo={rotulo} erro={erros?.[campo]}>
          {(controle) => (
            <select {...controle} className={SELETOR} {...register(`perfil.${campo}`, numerico ? { setValueAs: comoNumero } : {})}>
              <option value="">Escolha</option>
              {Object.entries(opcoes).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
            </select>
          )}
        </Campo>
      ))}
      <GrupoCampos legenda="Quem já vive na casa" className={LARGO}>
        <div className="flex flex-wrap gap-2">
          {MORADORES.map(([campo, rotulo, Icone]) => (
            <label key={campo} className={FICHA}>
              <input type="checkbox" {...register(`perfil.${campo}`)} /><Icone className={ICONE} aria-hidden />{rotulo}
            </label>
          ))}
        </div>
      </GrupoCampos>
    </>
  );
}
