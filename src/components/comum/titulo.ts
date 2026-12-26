"use client";

import { useEffect } from "react";

/**
 * Título da aba para telas cujo conteúdo só existe no navegador (generateMetadata não enxerga esses dados).
 * O Next grava o <title> dos metadados da rota depois desta tela aparecer, então o título é reaplicado
 * sempre que o <head> muda. Ao sair (ou ficar escondida pela navegação), a tela para de vigiar e devolve o anterior.
 */
export function useTituloDaPagina(titulo: string | undefined) {
  useEffect(() => {
    if (!titulo) return;
    const anterior = document.title;
    const aplicar = () => { if (document.title !== titulo) document.title = titulo; };
    aplicar();
    const vigia = new MutationObserver(aplicar);
    vigia.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => {
      vigia.disconnect();
      if (document.title === titulo) document.title = anterior;
    };
  }, [titulo]);
}
