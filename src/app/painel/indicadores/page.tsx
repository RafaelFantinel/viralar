import type { Metadata } from "next";
import { Indicadores } from "@/components/painel/indicadores";
import { MARCA } from "@/domain/marca";

export const metadata: Metadata = { title: `Indicadores | ${MARCA}` };

export default function PaginaIndicadores() {
  return <Indicadores />;
}
