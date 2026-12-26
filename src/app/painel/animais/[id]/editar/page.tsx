import type { Metadata } from "next";
import { EditarAnimal } from "@/components/painel/formulario-animal";
import { MARCA } from "@/domain/marca";

export const metadata: Metadata = { title: `Editar animal | ${MARCA}` };

export default function PaginaEditarAnimal() {
  return <EditarAnimal />;
}
