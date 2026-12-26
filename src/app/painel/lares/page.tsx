import type { Metadata } from "next";
import { Lares } from "@/components/painel/lares";
import { MARCA } from "@/domain/marca";

export const metadata: Metadata = { title: `Lares temporários | ${MARCA}` };

export default function PaginaLares() {
  return <Lares />;
}
