import type { Metadata } from "next";
import { Interessados } from "@/components/painel/interessados";
import { MARCA } from "@/domain/marca";

export const metadata: Metadata = { title: `Interessados | ${MARCA}` };

export default function PaginaInteressados() {
  return <Interessados />;
}
