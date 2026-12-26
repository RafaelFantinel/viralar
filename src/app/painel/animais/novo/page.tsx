import type { Metadata } from "next";
import { NovoAnimal } from "@/components/painel/formulario-animal";
import { MARCA } from "@/domain/marca";

export const metadata: Metadata = { title: `Cadastrar animal | ${MARCA}` };

export default function PaginaNovoAnimal() {
  return <NovoAnimal />;
}
