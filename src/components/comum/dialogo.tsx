"use client";

import { useCallback, useLayoutEffect, useState, type FormEventHandler, type ReactNode } from "react";
import { X } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

/**
 * Estado de um diálogo que fecha quando a página é escondida pela navegação
 * (o Next.js mantém páginas visitadas montadas e escondidas).
 */
export function useAberto(inicial = false) {
  const [aberto, setAberto] = useState(inicial);
  useLayoutEffect(() => () => setAberto(false), []);
  const abrir = useCallback(() => setAberto(true), []);
  const fechar = useCallback(() => setAberto(false), []);
  return { aberto, setAberto, abrir, fechar };
}

interface PropsDialogo {
  aberto: boolean;
  aoMudar: (aberto: boolean) => void;
  titulo: string;
  confirmar: string;
  perigo?: boolean;
  ocupado?: boolean;
  aoEnviar: FormEventHandler<HTMLFormElement>;
  children: ReactNode;
}

export function Dialogo({ aberto, aoMudar, titulo, confirmar, perigo = false, ocupado = false, aoEnviar, children }: PropsDialogo) {
  return (
    <Dialog open={aberto} onOpenChange={aoMudar}>
      <DialogContent
        showCloseButton={false}
        className="block max-h-[calc(100dvh-2rem)] w-[min(34rem,calc(100vw-2rem))] max-w-none gap-0 overflow-y-auto rounded-raio-g bg-papel p-0 text-base text-tinta shadow-sombra ring-0 sm:max-w-none"
      >
        <form noValidate onSubmit={aoEnviar}>
          <header className="flex items-center justify-between gap-4 pt-4 pr-4 pb-2 pl-6">
            <DialogTitle className="text-xl font-bold leading-[1.2]">{titulo}</DialogTitle>
            <DialogClose asChild>
              <Button variant="icone" aria-label="Fechar"><X aria-hidden /></Button>
            </DialogClose>
          </header>
          <DialogDescription className="sr-only">{titulo}</DialogDescription>
          <div className="grid gap-5 px-6 pt-2 pb-6">{children}</div>
          <footer className="flex flex-wrap justify-end gap-2 border-t border-linha px-6 py-4">
            <DialogClose asChild><Button>Cancelar</Button></DialogClose>
            <Button type="submit" variant={perigo ? "perigo" : "primario"} disabled={ocupado}>{confirmar}</Button>
          </footer>
        </form>
      </DialogContent>
    </Dialog>
  );
}
