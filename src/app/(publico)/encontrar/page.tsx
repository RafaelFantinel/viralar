import type { Metadata } from "next";
import { Encontrar } from "@/components/publico/encontrar";
import { MARCA } from "@/domain/marca";

export const metadata: Metadata = { title: `Encontrar meu par | ${MARCA}` };

export default function PaginaEncontrar() {
  return <Encontrar />;
}
