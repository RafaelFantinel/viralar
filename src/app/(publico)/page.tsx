import { Suspense } from "react";
import { ComoFunciona } from "@/components/publico/como-funciona";
import { VitrineEsperando, VitrinePeloEndereco } from "@/components/publico/vitrine";

export default function PaginaInicial() {
  return (
    <>
      <Suspense fallback={<VitrineEsperando />}>
        <VitrinePeloEndereco />
      </Suspense>
      <ComoFunciona />
    </>
  );
}
