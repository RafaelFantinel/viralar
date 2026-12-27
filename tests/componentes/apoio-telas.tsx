// Monta telas sobre o mock. comoReal troca só o modo (e o que o teste pedir): as telas leem o modo para decidir
// o que mostrar, e o comportamento dos dados no modo real já é coberto pela suíte de contrato.
import { render } from "@testing-library/react";
import type { ReactNode } from "react";
import { vi } from "vitest";
import type { Repositorio, RepositorioSessao } from "@/application/portas";
import { ProvedorDados, type Avisador } from "@/components/dados/provedor-dados";
import { criarRepositorioMock } from "@/infrastructure/mock/repositorio-mock";
import { AGORA, memoria } from "../integration/apoio";

export function comoReal(repositorio: Repositorio, sessao: Partial<RepositorioSessao> = {}): Repositorio {
  return { ...repositorio, sessao: { ...repositorio.sessao, ...sessao, modo: "real" } };
}

export function montarTela(conteudo: ReactNode, ajustar: (r: Repositorio) => Repositorio = (r) => r) {
  const repositorio = ajustar(criarRepositorioMock(memoria(), () => AGORA));
  const avisador = { sucesso: vi.fn(), erro: vi.fn() } satisfies Avisador;
  render(<ProvedorDados criarRepositorio={() => repositorio} avisador={avisador}>{conteudo}</ProvedorDados>);
  return { repositorio, avisador };
}
