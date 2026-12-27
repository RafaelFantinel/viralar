// Monta telas sobre o dublê. comSessao troca métodos da sessão que o dublê não imita (confirmação de e-mail,
// links); o comportamento deles no Supabase é coberto pela suíte de contrato e por sessao-real.test.ts.
import { render } from "@testing-library/react";
import type { ReactNode } from "react";
import { vi } from "vitest";
import type { Repositorio, RepositorioSessao } from "@/application/portas";
import { ProvedorDados, type Avisador } from "@/components/dados/provedor-dados";
import { criarRepositorioMock } from "../apoio/mock/repositorio-mock";
import { AGORA, memoria } from "../integration/apoio";

export function comSessao(repositorio: Repositorio, sessao: Partial<RepositorioSessao>): Repositorio {
  return { ...repositorio, sessao: { ...repositorio.sessao, ...sessao } };
}

export function montarTela(conteudo: ReactNode, ajustar: (r: Repositorio) => Repositorio = (r) => r) {
  const mock = criarRepositorioMock(memoria(), () => AGORA);
  const repositorio = ajustar(mock);
  const avisador = { sucesso: vi.fn(), erro: vi.fn() } satisfies Avisador;
  render(<ProvedorDados criarRepositorio={() => repositorio} avisador={avisador}>{conteudo}</ProvedorDados>);
  return { repositorio, mock, avisador };
}
