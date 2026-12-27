import type { Metadata } from "next";
import { RecuperarSenha } from "@/components/publico/senha";
import { MARCA } from "@/domain/marca";

export const metadata: Metadata = { title: `Esqueci a senha | ${MARCA}` };

export default function PaginaRecuperarSenha() {
  return <RecuperarSenha />;
}
