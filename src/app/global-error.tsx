"use client";

import "./globals.css";
import { FalhaInesperada, type PropsErro } from "@/components/comum/falha-inesperada";
import { figtreeLatin, figtreeLatinExt } from "./fontes";

// Último recurso: substitui o layout da raiz, então traz o próprio documento, os estilos e a fonte.
export default function ErroGeral(props: PropsErro) {
  return (
    <html lang="pt-BR" className={`${figtreeLatin.className} ${figtreeLatinExt.className}`}>
      <body>
        <main className="limite py-12"><FalhaInesperada {...props} voltar={{ href: "/", rotulo: "Ver animais para adoção" }} /></main>
      </body>
    </html>
  );
}
