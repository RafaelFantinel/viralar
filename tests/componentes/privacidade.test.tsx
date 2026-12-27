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
import { comoReal, montarTela } from "./apoio-telas";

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

describe("Privacidade no modo real", () => {
  test("should_keep_sent_requests_and_explain_how_to_delete_them_when_mode_is_real", async () => {
    const esquecer = vi.fn(async () => {});
    const { repositorio } = montarTela(<Privacidade />, (r) => {
      const real = comoReal(r);
      return { ...real, vitrine: { ...real.vitrine, esquecerNavegador: esquecer } };
    });
    const id = await repositorio.vitrine.enviarInteresse("a21", interesse());
    expect(screen.getByText(/Pedidos de adoção já enviados ficam com a organização/)).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Apagar meus dados" }));
    await userEvent.click(await screen.findByRole("button", { name: "Apagar dados" }));
    await waitFor(() => expect(esquecer).toHaveBeenCalledOnce());
    await repositorio.sessao.entrar("focinho");
    expect((await repositorio.solicitacoes.minhasSolicitacoes()).some((s) => s.id === id)).toBe(true);
  });

  test("should_say_demo_resets_everything_when_mode_is_demo", async () => {
    montarTela(<Privacidade />);
    expect(await screen.findByText(/volta aos dados fictícios iniciais/)).toBeTruthy();
  });

  test("should_name_operator_region_and_session_cookie_when_mode_is_real", async () => {
    montarTela(<Privacidade />, (r) => comoReal(r));
    expect(await screen.findByRole("heading", { name: "Onde ficam os dados" })).toBeTruthy();
    expect(screen.getByText(/no Supabase, .*como operador, em servidores na região de São Paulo/)).toBeTruthy();
    expect(screen.getByText(/cookie de sessão/)).toBeTruthy();
  });

  test("should_not_say_data_stays_in_browser_when_mode_is_real", async () => {
    montarTela(<Privacidade />, (r) => comoReal(r));
    await screen.findByRole("heading", { name: "Onde ficam os dados" });
    expect(screen.queryByText(/fica só neste navegador e não chega a nenhuma organização/)).toBeNull();
    expect(screen.queryByText(/na próxima vez que o .* for aberto/)).toBeNull();
  });

  test("should_hide_server_section_when_mode_is_demo", async () => {
    montarTela(<Privacidade />);
    await screen.findByText(/fica só neste navegador e não chega a nenhuma organização/);
    expect(screen.queryByRole("heading", { name: "Onde ficam os dados" })).toBeNull();
  });
});
