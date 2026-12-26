"use client";

import { useLayoutEffect, useState, type FormEvent, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { formularioAdocaoEsquema } from "@/application/esquemas";
import { Dialogo } from "@/components/comum/dialogo";
import { AREA, Campo, ENTRADA, focarPrimeiroErro, MensagemErro, OPCAO_LINHA, OPCAO_NIVEL } from "@/components/comum/formulario";
import { useAcao } from "@/components/dados/provedor-dados";
import { estaAberta, ETAPAS, MOTIVOS_ENCERRAMENTO } from "@/domain/rotulos";
import { dataParaCampo, plural } from "@/domain/texto";
import type { Animal, Etapa, Solicitacao } from "@/domain/tipos";
import { LISTA_OPCOES } from "./comum";

type EntradaAdocao = z.input<ReturnType<typeof formularioAdocaoEsquema>>;
type DadosAdocao = z.output<ReturnType<typeof formularioAdocaoEsquema>>;

interface PropsDialogo { solicitacao: Solicitacao; animal: Animal; aoFechar: () => void }

function DialogoAdocao({ solicitacao, animal, outras, aoFechar }: PropsDialogo & { outras: number }) {
  const agir = useAcao();
  const [agora] = useState(Date.now);
  const hoje = dataParaCampo(agora);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<EntradaAdocao, unknown, DadosAdocao>({
    resolver: zodResolver(formularioAdocaoEsquema(agora)),
    defaultValues: { data: hoje, observacoes: "", termo: false as unknown as true },
    shouldFocusError: false,
  });
  async function registrar({ data, observacoes }: DadosAdocao) {
    const { ok } = await agir((r) => r.solicitacoes.registrarAdocao(solicitacao.id, { data, observacoes }), `Adoção registrada. ${animal.nome} saiu da vitrine.`);
    if (ok) aoFechar();
  }
  return (
    <Dialogo
      aberto
      aoMudar={(aberto) => { if (!aberto) aoFechar(); }}
      titulo={`Registrar adoção de ${animal.nome}`}
      confirmar="Registrar adoção"
      ocupado={isSubmitting}
      aoEnviar={(e) => { const f = e.currentTarget; return handleSubmit(registrar, () => focarPrimeiroErro(f))(e); }}
    >
      <p>
        <strong>{solicitacao.nome}</strong> adota {animal.nome}. O animal sai da vitrine na hora
        {outras > 0 && ` e ${plural(outras, "outra solicitação aberta será encerrada", "outras solicitações abertas serão encerradas")}`}.
      </p>
      <Campo rotulo="Data da adoção" erro={errors.data}>{(c) => <input {...c} type="date" max={hoje} className={ENTRADA} {...register("data")} />}</Campo>
      <Campo rotulo="Observações (opcional)" dica="Só o que for preciso para acompanhar a adoção." erro={errors.observacoes}>
        {(c) => <textarea {...c} className={AREA} maxLength={400} placeholder="Ex.: retorno combinado em 30 dias" {...register("observacoes")} />}
      </Campo>
      <div>
        <label className={OPCAO_LINHA}>
          <input type="checkbox" aria-invalid={errors.termo ? true : undefined} {...register("termo")} />
          <span>O termo de adoção foi assinado</span>
        </label>
        <MensagemErro erro={errors.termo} />
      </div>
    </Dialogo>
  );
}

function DialogoEncerramento({ solicitacao, animal, aoFechar }: PropsDialogo) {
  const agir = useAcao();
  async function encerrar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const motivo = String(new FormData(e.currentTarget).get("motivo"));
    if ((await agir((r) => r.solicitacoes.encerrar(solicitacao.id, motivo), "Solicitação encerrada.")).ok) aoFechar();
  }
  return (
    <Dialogo aberto aoMudar={(aberto) => { if (!aberto) aoFechar(); }} titulo={`Encerrar solicitação de ${solicitacao.nome}`} confirmar="Encerrar solicitação" aoEnviar={encerrar}>
      <p>{animal.nome} continua disponível para outras pessoas.</p>
      <fieldset>
        <legend className="mb-1.5 block text-[0.9375rem] font-semibold">Motivo</legend>
        <div className={LISTA_OPCOES}>
          {MOTIVOS_ENCERRAMENTO.map((m, i) => (
            <label key={m} className={OPCAO_NIVEL}><input type="radio" name="motivo" value={m} defaultChecked={i === 0} /><span>{m}</span></label>
          ))}
        </div>
      </fieldset>
    </Dialogo>
  );
}

type Pedido = { tipo: "adotada" | "encerrada"; solicitacao: Solicitacao; animal: Animal; outras: number } | null;

/**
 * Troca de etapa a partir do quadro ou da ficha. Concluir nunca acontece direto:
 * "Adoção registrada" abre o registro e "Encerradas" abre o motivo.
 */
export function useMudarEtapa(todas: Solicitacao[]): { mudar: (s: Solicitacao, animal: Animal, etapa: Etapa) => void; dialogos: ReactNode } {
  const agir = useAcao();
  const [pedido, setPedido] = useState<Pedido>(null);
  useLayoutEffect(() => () => setPedido(null), []);
  function mudar(solicitacao: Solicitacao, animal: Animal, etapa: Etapa) {
    if (etapa === solicitacao.etapa) return;
    if (etapa === "adotada" || etapa === "encerrada") {
      const outras = todas.filter((o) => o.animalId === animal.id && o.id !== solicitacao.id && estaAberta(o.etapa)).length;
      setPedido({ tipo: etapa, solicitacao, animal, outras });
      return;
    }
    void agir((r) => r.solicitacoes.moverSolicitacao(solicitacao.id, etapa), `${solicitacao.nome}: ${ETAPAS[etapa].toLowerCase()}.`);
  }
  const fechar = () => setPedido(null);
  const dialogos = pedido && (pedido.tipo === "adotada"
    ? <DialogoAdocao solicitacao={pedido.solicitacao} animal={pedido.animal} outras={pedido.outras} aoFechar={fechar} />
    : <DialogoEncerramento solicitacao={pedido.solicitacao} animal={pedido.animal} aoFechar={fechar} />);
  return { mudar, dialogos };
}
