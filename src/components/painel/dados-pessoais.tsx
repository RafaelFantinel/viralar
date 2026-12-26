"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialogo, useAberto } from "@/components/comum/dialogo";
import { useAcao } from "@/components/dados/provedor-dados";
import { DIAS_GUARDA_ENCERRADAS } from "@/domain/privacidade";
import { formatarData } from "@/domain/texto";
import type { Solicitacao } from "@/domain/tipos";
import { BLOCO, TITULO_BLOCO } from "./comum";

function descreverGuarda(s: Solicitacao) {
  if (s.etapa === "adotada") return "Os dados fazem parte do registro da adoção em vigor e não podem ser excluídos agora.";
  return `Solicitações encerradas sem adoção são apagadas depois de ${DIAS_GUARDA_ENCERRADAS} dias. Se a pessoa pedir, exclua antes.`;
}

export function DadosPessoais({ solicitacao: s }: { solicitacao: Solicitacao }) {
  const agir = useAcao();
  const router = useRouter();
  const excluir = useAberto();
  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if ((await agir((r) => r.solicitacoes.excluirSolicitacao(s.id), "Dados da pessoa excluídos.")).ok) router.push("/painel/interessados");
  }
  return (
    <section className={BLOCO}>
      <h2 className={TITULO_BLOCO}>Dados pessoais</h2>
      <div className="grid gap-3 text-[0.9375rem]">
        <p>{s.outrosAnimais ? "Aceitou ser considerada para outros animais." : "Quer ser considerada só para o animal que pediu."}</p>
        {s.outrosAnimais && <Button onClick={() => agir((r) => r.solicitacoes.retirarOutrosAnimais(s.id), "A pessoa não aparece mais para outros animais.")}>Retirar a pedido da pessoa</Button>}
        <p className="text-tinta-2">{s.privacidade ? `Leu o aviso de privacidade em ${formatarData(s.privacidade.em)}.` : "Sem registro de leitura do aviso de privacidade."}</p>
        <p className="text-tinta-2">{descreverGuarda(s)}</p>
        {s.etapa !== "adotada" && <Button variant="discreto" className="text-vermelho" onClick={excluir.abrir}><Trash2 aria-hidden />Excluir dados da pessoa</Button>}
      </div>
      <Dialogo aberto={excluir.aberto} aoMudar={excluir.setAberto} titulo={`Excluir os dados de ${s.nome}?`} confirmar="Excluir dados" perigo aoEnviar={enviar}>
        <p>Contato, respostas, mensagem e anotações serão apagados, e o nome sai do histórico. Não dá para desfazer.</p>
      </Dialogo>
    </section>
  );
}
