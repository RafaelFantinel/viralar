import type { Metadata } from "next";
import { Animais } from "@/components/painel/animais";
import { MARCA } from "@/domain/marca";

export const metadata: Metadata = { title: `Animais | ${MARCA}` };

export default function PaginaAnimais() {
  return <Animais />;
}
