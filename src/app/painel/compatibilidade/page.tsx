import type { Metadata } from "next";
import { Compatibilidade } from "@/components/painel/compatibilidade";
import { MARCA } from "@/domain/marca";

export const metadata: Metadata = { title: `Compatibilidade | ${MARCA}` };

export default function PaginaCompatibilidade() {
  return <Compatibilidade />;
}
