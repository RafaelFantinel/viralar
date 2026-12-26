"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { ajudaEsquema } from "@/application/esquemas";
import { AREA, Campo, focarPrimeiroErro, SELETOR } from "@/components/comum/formulario";
import { Dialogo } from "@/components/comum/dialogo";
import { useAcao } from "@/components/dados/provedor-dados";
import type { Animal, OrganizacaoPublica } from "@/domain/tipos";

type DadosAjuda = z.output<typeof ajudaEsquema>;

/** A chave completa a frase da notificação: "{organização} {chave} {animal}". */
export const TIPOS_AJUDA: Record<string, string> = {
  "ofereceu lar temporário para": "Tenho um lar temporário",
  "tem um interessado para": "Conheço alguém que quer adotar",
  "quer ajudar na divulgação de": "Posso divulgar",
  "perguntou sobre": "Quero tirar uma dúvida",
};

interface PropsAjuda { animal: Animal; dona: OrganizacaoPublica; aberto: boolean; aoMudar: (aberto: boolean) => void }

export function DialogoAjuda({ animal, dona, aberto, aoMudar }: PropsAjuda) {
  const agir = useAcao();
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<DadosAjuda>({
    resolver: zodResolver(ajudaEsquema), defaultValues: { tipo: Object.keys(TIPOS_AJUDA)[0], mensagem: "" }, shouldFocusError: false,
  });
  const enviar = async ({ tipo, mensagem }: DadosAjuda) => {
    const { ok } = await agir((r) => r.rede.oferecerAjuda(animal.id, tipo, mensagem), `Mensagem enviada para ${dona.nome}.`);
    if (ok) { reset(); aoMudar(false); }
  };
  return (
    <Dialogo
      aberto={aberto}
      aoMudar={aoMudar}
      titulo={`Ajudar ${animal.nome}`}
      confirmar="Enviar mensagem"
      ocupado={isSubmitting}
      aoEnviar={(e) => { const f = e.currentTarget; return handleSubmit(enviar, () => focarPrimeiroErro(f))(e); }}
    >
      <p>{dona.nome} recebe uma notificação e responde pelo contato da sua organização.</p>
      <Campo rotulo="Como você pode ajudar">
        {(c) => (
          <select {...c} className={SELETOR} {...register("tipo")}>
            {Object.entries(TIPOS_AJUDA).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
          </select>
        )}
      </Campo>
      <Campo rotulo="Mensagem" erro={errors.mensagem}>{(c) => <textarea {...c} className={AREA} maxLength={400} {...register("mensagem")} />}</Campo>
    </Dialogo>
  );
}
