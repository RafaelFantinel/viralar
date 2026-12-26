import type { Metadata } from "next";
import { Ajustes } from "@/components/painel/ajustes";
import { MARCA } from "@/domain/marca";

export const metadata: Metadata = { title: `Ajustes | ${MARCA}` };

export default function PaginaAjustes() {
  return <Ajustes />;
}
