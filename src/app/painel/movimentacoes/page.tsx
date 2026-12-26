import type { Metadata } from "next";
import { Movimentacoes } from "@/components/painel/registros";
import { MARCA } from "@/domain/marca";

export const metadata: Metadata = { title: `Movimentações | ${MARCA}` };

export default function PaginaMovimentacoes() {
  return <Movimentacoes />;
}
