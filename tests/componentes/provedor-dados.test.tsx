// @vitest-environment happy-dom
import { act, render, screen, waitFor } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { MENSAGEM_ERRO_INESPERADO } from "@/application/erros";
import { ProvedorDados, useAcao, useConsulta, type Avisador } from "@/components/dados/provedor-dados";
import { criarRepositorioMock } from "../apoio/mock/repositorio-mock";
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
  const repositorio = criarRepositorioMock(memoria());
  if (orgId) await repositorio.entrarComo(orgId);
  const avisador = { sucesso: vi.fn(), erro: vi.fn() } satisfies Avisador;
  render(<ProvedorDados criarRepositorio={() => repositorio} avisador={avisador}><StatusDaTonha /></ProvedorDados>);
  return avisador;
}

function TamanhoDaVitrine() {
  const consulta = useConsulta((r) => r.vitrine.vitrine());
  return <p>{consulta.carregando ? "carregando" : consulta.dados?.length}</p>;
}

function ComInicial({ consultar }: { consultar: () => Promise<string> }) {
  const { carregando, dados, erro } = useConsulta(consultar, [], "do servidor");
  return <p>{carregando ? "carregando" : erro ?? dados}</p>;
}
const montarComInicial = (consultar: () => Promise<string>) =>
  render(<ProvedorDados criarRepositorio={() => criarRepositorioMock(memoria())}><ComInicial consultar={consultar} /></ProvedorDados>);

describe("ProvedorDados", () => {
  test("should_replace_server_data_when_first_read_arrives", async () => {
    montarComInicial(async () => "do banco");
    expect([screen.getByText("do servidor"), await screen.findByText("do banco")]).toHaveLength(2);
  });

  test("should_keep_server_data_when_first_read_fails", async () => {
    const registro = vi.spyOn(console, "error").mockImplementation(() => {});
    montarComInicial(async () => { throw new TypeError("fora do ar"); });
    await waitFor(() => expect(registro).toHaveBeenCalled());
    registro.mockRestore();
    expect(screen.getByText("do servidor")).toBeTruthy();
  });

  test("should_hydrate_without_mismatch_when_screen_reads_data", async () => {
    const arvore = <ProvedorDados criarRepositorio={() => criarRepositorioMock(memoria())}><TamanhoDaVitrine /></ProvedorDados>;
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
    await waitFor(() => expect(conteiner.textContent).toBe("35"));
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
