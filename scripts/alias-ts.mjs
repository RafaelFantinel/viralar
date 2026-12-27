// Deixa o Node rodar os .ts do projeto direto: resolve o alias @/ e imports sem extensão.
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const SRC = fileURLToPath(new URL("../src/", import.meta.url));

registerHooks({
  resolve(especificador, contexto, proximo) {
    let alvo = especificador.startsWith("@/") ? pathToFileURL(SRC + especificador.slice(2)).href : especificador;
    const relativo = alvo.startsWith(".") || alvo.startsWith("file:");
    if (relativo) {
      const base = new URL(alvo, contexto.parentURL);
      for (const extensao of ["", ".ts", "/index.ts"]) {
        const tentativa = new URL(base.href + extensao);
        if (existsSync(fileURLToPath(tentativa)) && !fileURLToPath(tentativa).endsWith("/")) { alvo = tentativa.href; break; }
      }
    }
    return proximo(alvo, contexto);
  },
});
