import type { Armazenamento, Repositorio } from "@/application/portas";
import { criarAnimais } from "./animais";
import { criarNucleo } from "./nucleo";
import { criarRede } from "./rede";
import { criarSessao } from "./sessao";
import { criarSolicitacoes } from "./solicitacoes";
import { criarVitrine } from "./vitrine";

export function criarRepositorioMock(armazenamento: Armazenamento, relogio: () => number = Date.now): Repositorio {
  const nucleo = criarNucleo(armazenamento, relogio);
  return {
    sessao: criarSessao(nucleo),
    vitrine: criarVitrine(nucleo),
    animais: criarAnimais(nucleo),
    solicitacoes: criarSolicitacoes(nucleo),
    rede: criarRede(nucleo),
  };
}
