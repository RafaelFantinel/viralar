// @vitest-environment happy-dom
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { ErroSemSessao, MENSAGEM_SEM_SESSAO } from "@/application/erros";
import { NovaSenha, RecuperarSenha } from "@/components/publico/senha";
import { comoReal, montarTela } from "./apoio-telas";

const navegacao = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => navegacao, usePathname: () => "/entrar", useSearchParams: () => new URLSearchParams(), useParams: () => ({}) }));

beforeEach(() => navegacao.push.mockClear());

describe("Esqueci a senha", () => {
  test("should_show_neutral_answer_when_link_is_requested", async () => {
    const recuperar = vi.fn(async () => {});
    montarTela(<RecuperarSenha />, (r) => comoReal(r, { recuperarSenha: recuperar }));
    await userEvent.type(await screen.findByLabelText("E-mail"), "quem@x.example");
    await userEvent.click(screen.getByRole("button", { name: "Enviar link" }));
    expect((await screen.findByRole("status")).textContent).toContain("Se quem@x.example tiver conta, enviamos um link");
  });

  test("should_point_to_email_and_send_nothing_when_email_is_invalid", async () => {
    const recuperar = vi.fn(async () => {});
    montarTela(<RecuperarSenha />, (r) => comoReal(r, { recuperarSenha: recuperar }));
    await userEvent.type(await screen.findByLabelText("E-mail"), "sem-arroba");
    await userEvent.click(screen.getByRole("button", { name: "Enviar link" }));
    await screen.findByText(/Informe/);
    expect([(await screen.findByLabelText("E-mail")).getAttribute("aria-invalid"), recuperar.mock.calls.length]).toEqual(["true", 0]);
  });

  test("should_explain_there_is_no_password_when_mode_is_demo", async () => {
    montarTela(<RecuperarSenha />);
    expect(await screen.findByText(/Na demonstração a senha não é conferida/)).toBeTruthy();
  });
});

describe("Nova senha", () => {
  test("should_save_and_open_panel_when_password_is_valid", async () => {
    const redefinir = vi.fn(async (senha: string) => { void senha; });
    montarTela(<NovaSenha />, (r) => comoReal(r, { redefinirSenha: redefinir }));
    await userEvent.type(await screen.findByLabelText("Senha nova"), "segredo-forte");
    await userEvent.type(screen.getByLabelText("Repita a senha"), "segredo-forte");
    await userEvent.click(screen.getByRole("button", { name: "Salvar senha" }));
    await waitFor(() => expect([redefinir.mock.calls[0]?.[0], navegacao.push.mock.calls[0]?.[0]]).toEqual(["segredo-forte", "/painel"]));
  });

  test("should_point_to_short_password_and_save_nothing_when_password_has_6_characters", async () => {
    const redefinir = vi.fn(async () => {});
    montarTela(<NovaSenha />, (r) => comoReal(r, { redefinirSenha: redefinir }));
    await userEvent.type(await screen.findByLabelText("Senha nova"), "abc123");
    await userEvent.type(screen.getByLabelText("Repita a senha"), "abc123");
    await userEvent.click(screen.getByRole("button", { name: "Salvar senha" }));
    expect([await screen.findByText("Use pelo menos 8 caracteres."), redefinir.mock.calls.length]).toEqual([expect.anything(), 0]);
  });

  test("should_show_error_and_stay_when_link_session_is_missing", async () => {
    const { avisador } = montarTela(<NovaSenha />, (r) => comoReal(r, { redefinirSenha: async () => { throw new ErroSemSessao(); } }));
    await userEvent.type(await screen.findByLabelText("Senha nova"), "segredo-forte");
    await userEvent.type(screen.getByLabelText("Repita a senha"), "segredo-forte");
    await userEvent.click(screen.getByRole("button", { name: "Salvar senha" }));
    await waitFor(() => expect([avisador.erro.mock.calls[0]?.[0], navegacao.push.mock.calls.length]).toEqual([MENSAGEM_SEM_SESSAO, 0]));
  });
});
