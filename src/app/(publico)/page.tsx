import { Suspense } from "react";
import { ComoFunciona } from "@/components/publico/como-funciona";
import { VitrinePeloEndereco, VitrineSemEndereco } from "@/components/publico/vitrine";
import { lerVitrinePublica } from "@/infrastructure/supabase/vitrine-publica";

export default async function PaginaInicial() {
  const inicial = await lerVitrinePublica();
  return (
    <>
      <Suspense fallback={<VitrineSemEndereco inicial={inicial} />}>
        <VitrinePeloEndereco inicial={inicial} />
      </Suspense>
      <ComoFunciona />
    </>
  );
}
