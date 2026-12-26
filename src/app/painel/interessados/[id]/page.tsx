import type { Metadata } from "next";
import { Interessado } from "@/components/painel/interessado";
import { MARCA } from "@/domain/marca";

export const metadata: Metadata = { title: `Interessado | ${MARCA}` };

export default function PaginaInteressado() {
  return <Interessado />;
}
