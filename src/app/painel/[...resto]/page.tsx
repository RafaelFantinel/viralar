import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MARCA } from "@/domain/marca";

export const metadata: Metadata = { title: `Página não encontrada | ${MARCA}` };

// Recolhe endereços do painel sem tela própria: sem esta rota, eles cairiam no not-found da raiz, fora da casca.
export default function PaginaDesconhecida() {
  notFound();
}
