import type { Metadata } from "next";
import { NovaSenha } from "@/components/publico/senha";
import { MARCA } from "@/domain/marca";

export const metadata: Metadata = { title: `Nova senha | ${MARCA}` };

export default function PaginaNovaSenha() {
  return <NovaSenha />;
}
