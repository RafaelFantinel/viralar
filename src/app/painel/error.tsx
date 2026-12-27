"use client";

import { FalhaInesperada, type PropsErro } from "@/components/comum/falha-inesperada";

export default function ErroNoPainel(props: PropsErro) {
  return <FalhaInesperada {...props} voltar={{ href: "/painel", rotulo: "Voltar ao início" }} />;
}
