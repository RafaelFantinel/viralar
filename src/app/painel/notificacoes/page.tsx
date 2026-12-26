import type { Metadata } from "next";
import { Notificacoes } from "@/components/painel/registros";
import { MARCA } from "@/domain/marca";

export const metadata: Metadata = { title: `Notificações | ${MARCA}` };

export default function PaginaNotificacoes() {
  return <Notificacoes />;
}
