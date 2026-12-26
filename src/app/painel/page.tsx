import type { Metadata } from "next";
import { Inicio } from "@/components/painel/inicio";
import { MARCA } from "@/domain/marca";

export const metadata: Metadata = { title: `Início | ${MARCA}` };

export default function PaginaInicio() {
  return <Inicio />;
}
