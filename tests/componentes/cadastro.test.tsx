// @vitest-environment happy-dom
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { Cadastro } from "@/components/publico/cadastro";
import { comoReal, montarTela } from "./apoio-telas";

const navegacao = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => navegacao, usePathname: () => "/cadastro", useSearchParams: () => new URLSearchParams(), useParams: () => ({}) }));

async function preencher(senha = "segredo-forte", confirmacao = senha) {
  const usuario = userEvent.setup();
  await usuario.type(screen.getByLabelText("Nome que aparece na vitrine"), "Patas do Sul");
  await usuario.type(screen.getByLabelText("Pessoa responsável"), "Lia Montes");
  await usuario.type(screen.getByLabelText("Cidade"), "Pelotas");
  await usuario.type(screen.getByLabelText("Estado (sigla)"), "rs");
  await usuario.type(screen.getByLabelText("WhatsApp"), "(53) 91234-5678");
  await usuario.type(screen.getByLabelText("E-mail de acesso"), "patas@x.example");
  await usuario.type(screen.getByLabelText("Senha"), senha);
  await usuario.type(screen.getByLabelText("Repita a senha"), confirmacao);
  await usuario.click(screen.getByRole("button", { name: "Criar ambiente" }));
}

beforeEach(() => navegacao.push.mockClear());

describe("Criar ambiente", () => {
  test("should_open_panel_right_away_when_mode_is_demo", async () => {
    montarTela(<Cadastro />);
    await preencher();
    await waitFor(() => expect(navegacao.push).toHaveBeenCalledWith("/painel"));
  });

  test("should_ask_to_confirm_email_and_stay_out_of_panel_when_mode_is_real", async () => {
    montarTela(<Cadastro />, (r) => comoReal(r, { cadastrarOrganizacao: async () => ({ confirmarEmail: true }) }));
    await preencher();
    expect([(await screen.findByRole("heading", { name: "Confirme o seu e-mail" })).textContent, navegacao.push.mock.calls.length]).toEqual(["Confirme o seu e-mail", 0]);
  });

  test("should_hide_demo_warning_when_mode_is_real", async () => {
    montarTela(<Cadastro />, (r) => comoReal(r));
    await screen.findByLabelText("Senha");
    expect(screen.queryByText(/Demonstração: os dados ficam só neste navegador/)).toBeNull();
  });

  test("should_point_to_short_password_and_send_nothing_when_password_has_6_characters", async () => {
    const cadastrar = vi.fn(async () => ({ confirmarEmail: true }));
    montarTela(<Cadastro />, (r) => comoReal(r, { cadastrarOrganizacao: cadastrar }));
    await preencher("abc123");
    expect([await screen.findByText("Use pelo menos 8 caracteres."), cadastrar.mock.calls.length]).toEqual([expect.anything(), 0]);
  });

  test("should_point_to_confirmation_when_passwords_differ", async () => {
    montarTela(<Cadastro />, (r) => comoReal(r));
    await preencher("segredo-forte", "segredo-fraco");
    expect(await screen.findByText("As senhas não conferem.")).toBeTruthy();
  });
});
