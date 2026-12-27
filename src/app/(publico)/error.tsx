"use client";

import { FalhaInesperada, type PropsErro } from "@/components/comum/falha-inesperada";

export default function ErroPublico(props: PropsErro) {
  return <div className="limite py-12"><FalhaInesperada {...props} voltar={{ href: "/", rotulo: "Ver animais para adoção" }} /></div>;
}
