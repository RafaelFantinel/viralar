// @vitest-environment happy-dom
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { ProvedorDados } from "@/components/dados/provedor-dados";
import { DadosPessoais } from "@/components/painel/dados-pessoais";
import { Privacidade } from "@/components/publico/privacidade";
import { CHAVE_PERFIL } from "@/components/publico/perfil-salvo";
import { criarRepositorioMock } from "@/infrastructure/mock/repositorio-mock";
import { AGORA, interesse, memoria } from "../integration/apoio";

const navegacao = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => navegacao }));

const avisador = { sucesso: vi.fn(), erro: vi.fn() };

describe("Privacidade", () => {
  test("should_erase_requests_and_answers_when_person_confirms", async () => {
    const repositorio = criarRepositorioMock(memoria(), () => AGORA);
    const id = await repositorio.vitrine.enviarInteresse("a21", interesse());
    sessionStorage.setItem(CHAVE_PERFIL, "{}");
    render(<ProvedorDados criarRepositorio={() => repositorio} avisador={avisador}><Privacidade /></ProvedorDados>);
    await userEvent.click(screen.getByRole("button", { name: "Apagar meus dados" }));
    await userEvent.click(await screen.findByRole("button", { name: "Apagar dados" }));
    await waitFor(() => expect(sessionStorage.getItem(CHAVE_PERFIL)).toBeNull());
    await repositorio.sessao.entrar("focinho");
    expect((await repositorio.solicitacoes.minhasSolicitacoes()).some((s) => s.id === id)).toBe(false);
  });

  test("should_delete_person_when_organization_confirms", async () => {
    const repositorio = criarRepositorioMock(memoria(), () => AGORA);
    await repositorio.sessao.entrar("focinho");
    const solicitacao = (await repositorio.solicitacoes.minhasSolicitacoes()).find((s) => s.id === "s1")!;
    render(<ProvedorDados criarRepositorio={() => repositorio} avisador={avisador}><DadosPessoais solicitacao={solicitacao} /></ProvedorDados>);
    await userEvent.click(screen.getByRole("button", { name: "Excluir dados da pessoa" }));
    await userEvent.click(await screen.findByRole("button", { name: "Excluir dados" }));
    await waitFor(() => expect(navegacao.push).toHaveBeenCalledWith("/painel/interessados"));
    expect((await repositorio.solicitacoes.minhasSolicitacoes()).some((s) => s.id === "s1")).toBe(false);
  });
});
