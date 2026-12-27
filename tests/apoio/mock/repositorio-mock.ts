import type { Armazenamento, Repositorio } from "@/application/portas";
import { criarAnimais } from "./animais";
import { criarNucleo } from "./nucleo";
import { criarRede } from "./rede";
import { criarSessao, entrarComo } from "./sessao";
import { criarSolicitacoes } from "./solicitacoes";
import { criarVitrine } from "./vitrine";

/** O dublê troca de conta sem senha; isso fica fora do contrato, que só entra com e-mail e senha. */
export interface RepositorioDeTeste extends Repositorio {
  entrarComo(orgId: string): Promise<void>;
}

export function criarRepositorioMock(armazenamento: Armazenamento, relogio: () => number = Date.now): RepositorioDeTeste {
  const nucleo = criarNucleo(armazenamento, relogio);
  return {
    entrarComo: (orgId) => entrarComo(nucleo, orgId),
    sessao: criarSessao(nucleo),
    vitrine: criarVitrine(nucleo),
    animais: criarAnimais(nucleo),
    solicitacoes: criarSolicitacoes(nucleo),
    rede: criarRede(nucleo),
  };
}
