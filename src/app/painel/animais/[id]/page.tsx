import type { Metadata } from "next";
import { FichaAnimal } from "@/components/painel/ficha-animal";
import { MARCA } from "@/domain/marca";

export const metadata: Metadata = { title: `Animal | ${MARCA}` };

export default function PaginaFichaAnimal() {
  return <FichaAnimal />;
}
