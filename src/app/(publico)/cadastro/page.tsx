import type { Metadata } from "next";
import { Cadastro } from "@/components/publico/cadastro";
import { MARCA } from "@/domain/marca";

export const metadata: Metadata = { title: `Criar ambiente | ${MARCA}` };

export default function PaginaCadastro() {
  return <Cadastro />;
}
