"use client";

import Link from "next/link";
import { useEffect } from "react";
import { TriangleAlert } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { MARCA } from "@/domain/marca";
import { Vazio } from "./exibicao";
import { useTituloDaPagina } from "./titulo";

/** O que o Next entrega a error.tsx e global-error.tsx. O erro pode ser qualquer valor lançado. */
export interface PropsErro { error: unknown; retry: () => void }

interface PropsFalha extends PropsErro { voltar: { href: string; rotulo: string } }

/** Tela de falha: o detalhe vai só para o registro do navegador. */
export function FalhaInesperada({ error, retry, voltar }: PropsFalha) {
  useTituloDaPagina(`Algo deu errado | ${MARCA}`);
  useEffect(() => { console.error("Falha ao mostrar a tela", error); }, [error]);
  return (
    <div role="alert">
      <Vazio
        principal
        icone={TriangleAlert}
        titulo="Algo deu errado"
        texto="Não conseguimos mostrar esta página. Tente de novo; se continuar, volte daqui a alguns minutos."
        acao={(
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="primario" onClick={() => retry()}>Tentar de novo</Button>
            <Link className={buttonVariants()} href={voltar.href}>{voltar.rotulo}</Link>
          </div>
        )}
      />
    </div>
  );
}
