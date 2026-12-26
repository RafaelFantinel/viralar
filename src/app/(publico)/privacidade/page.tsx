import type { Metadata } from "next";
import { Privacidade } from "@/components/publico/privacidade";
import { MARCA } from "@/domain/marca";

export const metadata: Metadata = { title: `Privacidade | ${MARCA}` };

export default function PaginaPrivacidade() {
  return <Privacidade />;
}
