import { PularParaConteudo, Rodape, Topo } from "@/components/publico/moldura";

export default function LayoutPublico({ children }: LayoutProps<"/">) {
  return (
    <>
      <PularParaConteudo />
      <Topo />
      <main id="conteudo" tabIndex={-1} className="outline-0">{children}</main>
      <Rodape />
    </>
  );
}
