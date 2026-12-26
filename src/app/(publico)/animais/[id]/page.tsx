import { Suspense } from "react";
import { Carregando } from "@/components/comum/exibicao";
import { PerfilPelaRota } from "@/components/publico/perfil-animal";

export default function PaginaDoAnimal() {
  return (
    <Suspense fallback={<div className="limite"><Carregando /></div>}>
      <PerfilPelaRota />
    </Suspense>
  );
}
