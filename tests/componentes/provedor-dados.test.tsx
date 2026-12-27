// @vitest-environment happy-dom
import { act, render, screen, waitFor } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { MENSAGEM_ERRO_INESPERADO } from "@/application/erros";
import type { Repositorio } from "@/application/portas";
import { criarRepositorioPadrao, ProvedorDados, useAcao, useConsulta, useModo, type Avisador } from "@/components/dados/provedor-dados";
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

function Modo() {
  return <p>{useModo() ?? "sem repositório"}</p>;
}

describe("ProvedorDados", () => {
  test("should_run_as_demo_when_supabase_variables_are_missing", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    expect(criarRepositorioPadrao().sessao.modo).toBe("demonstracao");
    vi.unstubAllEnvs();
  });

  test("should_expose_mode_to_screens_when_repository_exists", async () => {
    render(<ProvedorDados criarRepositorio={() => criarRepositorioMock(memoria())}><Modo /></ProvedorDados>);
    expect(await screen.findByText("demonstracao")).toBeTruthy();
  });

  test("should_hydrate_without_mismatch_when_screen_depends_on_mode", async () => {
    const arvore = <ProvedorDados criarRepositorio={() => criarRepositorioMock(memoria())}><Modo /></ProvedorDados>;
    // No servidor não há window, então o repositório ainda não existe.
    vi.stubGlobal("window", undefined);
    const html = renderToString(arvore);
    vi.unstubAllGlobals();
    const conteiner = document.createElement("div");
    conteiner.innerHTML = html;
    document.body.append(conteiner);
    const erroDeHidratacao = vi.fn();
    await act(async () => { hydrateRoot(conteiner, arvore, { onRecoverableError: erroDeHidratacao }); });
    expect(erroDeHidratacao).not.toHaveBeenCalled();
    expect(conteiner.textContent).toBe("demonstracao");
  });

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
