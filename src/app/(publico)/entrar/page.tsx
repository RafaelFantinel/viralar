import type { Metadata } from "next";
import { Entrar } from "@/components/publico/entrar";
import { MARCA } from "@/domain/marca";

export const metadata: Metadata = { title: `Entrar | ${MARCA}` };

export default function PaginaEntrar() {
  return <Entrar />;
}
