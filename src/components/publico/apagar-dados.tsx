"use client";

import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialogo, useAberto } from "@/components/comum/dialogo";
import { useAcao } from "@/components/dados/provedor-dados";
import { esquecerPerfil } from "./perfil-salvo";

// O pedido já está com a organização: só ela pode apagá-lo, e o visitante não tem conta para provar quem é.
const DESCRICAO = "Remove os favoritos e as respostas guardadas neste navegador. Pedidos de adoção já enviados ficam com a organização que os recebeu: para apagar um pedido, peça a ela pela conversa que ela abrir com você no e-mail ou WhatsApp informado.";
const AVISO = "Favoritos e respostas guardadas somem deste navegador. Os pedidos já enviados não são apagados.";

/** Quem só enviou um interesse não entra no painel, mas também precisa conseguir apagar o que deixou aqui. */
export function ApagarDados() {
  const agir = useAcao();
  const dialogo = useAberto();
  async function confirmar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!(await agir((r) => r.vitrine.esquecerNavegador(), "Dados apagados deste navegador.")).ok) return;
    esquecerPerfil();
    dialogo.fechar();
  }
  return (
    <section className="mt-9">
      <h2>Apagar o que está neste navegador</h2>
      <p className="mt-3 mb-4">{DESCRICAO}</p>
      <Button className="text-vermelho" onClick={dialogo.abrir}>Apagar meus dados</Button>
      <Dialogo aberto={dialogo.aberto} aoMudar={dialogo.setAberto} titulo="Apagar os dados deste navegador?" confirmar="Apagar dados" perigo aoEnviar={confirmar}>
        <p>{AVISO}</p>
      </Dialogo>
    </section>
  );
}
