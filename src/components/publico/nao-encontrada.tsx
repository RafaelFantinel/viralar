import Link from "next/link";
import { SearchX } from "lucide-react";
import { Vazio } from "@/components/comum/exibicao";
import { buttonVariants } from "@/components/ui/button";
import { MolduraPublica } from "./moldura";

/** Endereço sem rota. Traz a própria moldura porque o not-found da raiz fica fora da área pública. */
export function PaginaNaoEncontrada() {
  return (
    <MolduraPublica>
      <div className="limite py-12">
        <Vazio
          principal
          icone={SearchX}
          titulo="Página não encontrada"
          texto="O endereço pode ter mudado ou ter sido digitado errado."
          acao={(
            <div className="flex flex-wrap justify-center gap-2">
              <Link className={buttonVariants({ variant: "primario" })} href="/">Ver animais para adoção</Link>
              <Link className={buttonVariants()} href="/entrar">Entrar no painel</Link>
            </div>
          )}
        />
      </div>
    </MolduraPublica>
  );
}
