// @vitest-environment happy-dom
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { MENSAGEM_ERRO_INESPERADO } from "@/application/erros";
import type { Repositorio } from "@/application/portas";
import { ProvedorDados, useAcao, useConsulta, type Avisador } from "@/components/dados/provedor-dados";
import { criarRepositorioMock } from "@/infrastructure/mock/repositorio-mock";
import { memoria } from "../integration/apoio";

function StatusDaTonha() {
  const consulta = useConsulta(async (r) => (await r.animais.meusAnimais()).find((a) => a.id === "a21")?.status);
  const agir = useAcao();
  return (
    <>
      <p>{consulta.carregando ? "carregando" : consulta.erro ?? consulta.dados}</p>
      <button onClick={() => agir((r) => r.animais.mudarStatus("a21", "reservado"), "Status alterado.")}>Reservar</button>
      <button onClick={() => agir(async () => { throw new TypeError("x is undefined"); })}>Quebrar</button>
    </>
  );
}

async function montar(orgId?: string) {
  const repositorio: Repositorio = criarRepositorioMock(memoria());
  if (orgId) await repositorio.sessao.entrar(orgId);
  const avisador = { sucesso: vi.fn(), erro: vi.fn() } satisfies Avisador;
  render(<ProvedorDados criarRepositorio={() => repositorio} avisador={avisador}><StatusDaTonha /></ProvedorDados>);
  return avisador;
}

describe("ProvedorDados", () => {
  test("should_reread_query_when_action_changes_data", async () => {
    const avisador = await montar("focinho");
    await userEvent.click(await screen.findByText("Reservar"));
    await waitFor(() => expect(screen.getByText("reservado")).toBeTruthy());
    expect(avisador.sucesso).toHaveBeenCalledWith("Status alterado.");
  });

  test("should_show_rule_message_when_action_breaks_a_rule", async () => {
    const avisador = await montar();
    await userEvent.click(screen.getByText("Reservar"));
    await waitFor(() => expect(avisador.erro).toHaveBeenCalledWith("Entre na sua conta para continuar."));
  });

  test("should_hide_internal_detail_when_action_fails_unexpectedly", async () => {
    const registro = vi.spyOn(console, "error").mockImplementation(() => {});
    const avisador = await montar("focinho");
    await userEvent.click(screen.getByText("Quebrar"));
    await waitFor(() => expect(avisador.erro).toHaveBeenCalledWith(MENSAGEM_ERRO_INESPERADO));
    expect(registro).toHaveBeenCalled();
    registro.mockRestore();
  });

  test("should_return_rule_message_when_query_breaks_a_rule", async () => {
    await montar();
    expect(await screen.findByText("Entre na sua conta para continuar.")).toBeTruthy();
  });
});
