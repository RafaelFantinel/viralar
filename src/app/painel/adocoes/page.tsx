import type { Metadata } from "next";
import { Adocoes } from "@/components/painel/registros";
import { MARCA } from "@/domain/marca";

export const metadata: Metadata = { title: `Adoções | ${MARCA}` };

export default function PaginaAdocoes() {
  return <Adocoes />;
}
