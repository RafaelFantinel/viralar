import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { IconeNivel } from "@/components/comum/exibicao";
import { NIVEIS } from "@/domain/rotulos";
import type { Nivel } from "@/domain/tipos";

const PASSOS = [
  ["Você escolhe e conta como vive", "O formulário pergunta sobre moradia, rotina e quem já mora com você."],
  ["Só quem cuida do animal recebe", "Seus dados vão para a organização responsável por ele. As outras participantes da rede não têm acesso."],
  ["A organização conversa e marca a visita", "Se der certo, a adoção é registrada e o animal sai da vitrine. Se não der, a solicitação é encerrada e ele continua disponível."],
] as const;

// Conteúdo fixo da página inicial: sai no HTML pré-renderizado, então os links com âncora (#como-funciona) funcionam de imediato.
export function ComoFunciona() {
  return (
    <>
      <section id="como-funciona" className="limite scroll-mt-4 pt-4 pb-20">
        <h2 className="mb-7 text-[2rem]">Da vitrine até a sua casa</h2>
        <ol className="grid grid-cols-3 gap-10 max-md:grid-cols-1 max-md:gap-7">
          {PASSOS.map(([titulo, texto]) => (
            <li key={titulo} className="border-t-3 border-tinta pt-4">
              <h3 className="mb-2 text-[1.1875rem]">{titulo}</h3>
              <p className="text-tinta-2">{texto}</p>
            </li>
          ))}
        </ol>
      </section>
      <section id="para-organizacoes" className="scroll-mt-4 bg-tinta text-white [&_:focus-visible]:outline-acao-clara">
        <div className="limite grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] items-center gap-16 py-16 max-md:grid-cols-1 max-md:gap-8 max-md:py-12">
          <div className="max-w-176">
            <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.1] text-white">Você resgata? Sua gestão continua sendo só sua.</h2>
            <p className="mt-4 text-lg text-hero-texto">
              Cada ONG ou protetor tem um ambiente próprio, com animais, lares temporários e interessados. Para cada animal, você decide quem enxerga:
            </p>
            <ul className="mt-7 mb-8 grid gap-3.5">
              {(Object.entries(NIVEIS) as [Nivel, (typeof NIVEIS)[Nivel]][]).map(([nivel, { rotulo, resumo }]) => (
                <li key={nivel} className="flex items-start gap-3">
                  <IconeNivel nivel={nivel} className="mt-[0.2em] size-[1.125em] shrink-0 text-acao-clara" />
                  <span><strong className="inline-block min-w-18">{rotulo}</strong> {resumo}</span>
                </li>
              ))}
            </ul>
            <Link className={buttonVariants({ variant: "primario" })} href="/cadastro">Criar ambiente da organização</Link>
          </div>
          <Image
            src="/animais/16.jpg"
            alt="Gata recebendo carinho no queixo"
            width={800}
            height={800}
            sizes="(max-width: 720px) 100vw, 40vw"
            className="max-h-108 w-full rounded-raio-g object-cover max-md:max-h-64"
          />
        </div>
      </section>
    </>
  );
}
