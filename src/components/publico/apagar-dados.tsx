"use client";

import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialogo, useAberto } from "@/components/comum/dialogo";
import { useAcao, useModo } from "@/components/dados/provedor-dados";
import { esquecerPerfil } from "./perfil-salvo";

const TEXTOS = {
  demonstracao: {
    descricao: "Remove pedidos, cadastros, fotos, favoritos e respostas, e volta aos dados fictícios iniciais.",
    aviso: "Tudo o que foi feito nesta demonstração será perdido, inclusive no painel.",
  },
  // No modo real o pedido já está com a organização: só ela pode apagá-lo, e o visitante não tem conta para provar quem é.
  real: {
    descricao: "Remove os favoritos e as respostas guardadas neste navegador. Pedidos de adoção já enviados ficam com a organização que os recebeu: para apagar um pedido, peça a ela pela conversa que ela abrir com você no e-mail ou WhatsApp informado.",
    aviso: "Favoritos e respostas guardadas somem deste navegador. Os pedidos já enviados não são apagados.",
  },
};

/** Quem só enviou um interesse não entra no painel, mas também precisa conseguir apagar o que deixou aqui. */
export function ApagarDados() {
  const agir = useAcao();
  const dialogo = useAberto();
  const textos = TEXTOS[useModo() ?? "demonstracao"];
  async function confirmar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!(await agir((r) => r.vitrine.esquecerNavegador(), "Dados apagados deste navegador.")).ok) return;
    esquecerPerfil();
    dialogo.fechar();
  }
  return (
    <section className="mt-9">
      <h2>Apagar o que está neste navegador</h2>
      <p className="mt-3 mb-4">{textos.descricao}</p>
      <Button className="text-vermelho" onClick={dialogo.abrir}>Apagar meus dados</Button>
      <Dialogo aberto={dialogo.aberto} aoMudar={dialogo.setAberto} titulo="Apagar os dados deste navegador?" confirmar="Apagar dados" perigo aoEnviar={confirmar}>
        <p>{textos.aviso}</p>
      </Dialogo>
    </section>
  );
}
