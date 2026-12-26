import type { Metadata } from "next";
import { CascaPelaRota } from "@/components/painel/casca";
import { PularParaConteudo } from "@/components/publico/moldura";
import { MARCA } from "@/domain/marca";

export const metadata: Metadata = { title: `Painel | ${MARCA}` };

export default function LayoutPainel({ children }: LayoutProps<"/painel">) {
  return (
    <>
      <PularParaConteudo />
      <CascaPelaRota>{children}</CascaPelaRota>
    </>
  );
}
