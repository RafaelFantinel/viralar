import type { Metadata } from "next";
import { PaginaNaoEncontrada } from "@/components/publico/nao-encontrada";
import { MARCA } from "@/domain/marca";

export const metadata: Metadata = { title: `Página não encontrada | ${MARCA}` };

export default function NaoEncontrada() {
  return <PaginaNaoEncontrada />;
}
