import type { Metadata } from "next";
import { Rede } from "@/components/painel/rede";
import { MARCA } from "@/domain/marca";

export const metadata: Metadata = { title: `Rede | ${MARCA}` };

export default function PaginaRede() {
  return <Rede />;
}
