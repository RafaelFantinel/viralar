import { Suspense } from "react";
import { Carregando } from "@/components/comum/exibicao";
import { InteressePelaRota } from "@/components/publico/formulario-interesse";

export default function PaginaDeInteresse() {
  return (
    <Suspense fallback={<div className="limite"><Carregando /></div>}>
      <InteressePelaRota />
    </Suspense>
  );
}
