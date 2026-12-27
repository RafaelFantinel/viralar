// @vitest-environment happy-dom
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { ErroDeUso } from "@/application/erros";
import type { RepositorioSessao } from "@/application/portas";
import { Ajustes } from "@/components/painel/ajustes";
import { CascaPainel } from "@/components/painel/casca";
import { novoRepositorio } from "../integration/apoio";
import { comSessao, montarTela } from "./apoio-telas";

const navegacao = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => navegacao, usePathname: () => "/painel/ajustes" }));

async function abrirDialogo(excluirConta: RepositorioSessao["excluirConta"]) {
  const focinho = await novoRepositorio("focinho");
  const { avisador } = montarTela(<CascaPainel caminho="/painel/ajustes"><Ajustes /></CascaPainel>, () => comSessao(focinho, { excluirConta }));
  await userEvent.click(await screen.findByRole("button", { name: "Excluir conta" }));
  await screen.findByRole("heading", { name: "Excluir ONG Focinho Livre?" });
  return avisador;
}
const confirmar = () => userEvent.click(screen.getByRole("button", { name: "Excluir tudo" }));

describe("Excluir conta", () => {
  beforeEach(() => navegacao.push.mockClear());

  test("should_leave_panel_when_password_is_accepted", async () => {
    const excluir = vi.fn(async () => {});
    await abrirDialogo(excluir);
    await userEvent.type(screen.getByLabelText("Sua senha"), "minha-senha");
    await confirmar();
    await waitFor(() => expect(navegacao.push).toHaveBeenCalledWith("/entrar"));
    expect(excluir).toHaveBeenCalledWith("minha-senha");
  });

  test("should_delete_nothing_when_password_is_empty", async () => {
    const excluir = vi.fn(async () => {});
    await abrirDialogo(excluir);
    await confirmar();
    expect([await screen.findByText("Informe sua senha."), excluir.mock.calls.length]).toEqual([expect.anything(), 0]);
  });

  test("should_stay_and_warn_when_password_is_refused", async () => {
    const avisador = await abrirDialogo(async () => { throw new ErroDeUso("Senha incorreta. Nada foi excluído."); });
    await userEvent.type(screen.getByLabelText("Sua senha"), "errada");
    await confirmar();
    await waitFor(() => expect(avisador.erro).toHaveBeenCalledWith("Senha incorreta. Nada foi excluído."));
    expect(navegacao.push).not.toHaveBeenCalled();
  });
});
