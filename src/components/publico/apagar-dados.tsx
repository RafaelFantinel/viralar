"use client";

import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialogo, useAberto } from "@/components/comum/dialogo";
import { useAcao } from "@/components/dados/provedor-dados";
import { esquecerPerfil } from "./perfil-salvo";

/** Quem só enviou um interesse não entra no painel, mas também precisa conseguir apagar o que deixou aqui. */
export function ApagarDados() {
  const agir = useAcao();
  const dialogo = useAberto();
  async function confirmar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!(await agir((r) => r.sessao.recomecar(), "Dados apagados deste navegador.")).ok) return;
    esquecerPerfil();
    dialogo.fechar();
  }
  return (
    <section className="mt-9">
      <h2>Apagar o que está neste navegador</h2>
      <p className="mt-3 mb-4">Remove pedidos, cadastros, fotos, favoritos e respostas, e volta aos dados fictícios iniciais.</p>
      <Button className="text-vermelho" onClick={dialogo.abrir}>Apagar meus dados</Button>
      <Dialogo aberto={dialogo.aberto} aoMudar={dialogo.setAberto} titulo="Apagar os dados deste navegador?" confirmar="Apagar dados" perigo aoEnviar={confirmar}>
        <p>Tudo o que foi feito nesta demonstração será perdido, inclusive no painel.</p>
      </Dialogo>
    </section>
  );
}
