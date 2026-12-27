// @vitest-environment happy-dom
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { ErroEmailNaoConfirmado } from "@/application/erros";
import { Entrar } from "@/components/publico/entrar";
import { comoReal, montarTela } from "./apoio-telas";

const navegacao = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => navegacao, usePathname: () => "/entrar", useSearchParams: () => new URLSearchParams(), useParams: () => ({}) }));

const AVISO_DEMO = /a senha não é conferida/;

async function entrarCom(email: string, senha: string) {
  await userEvent.type(await screen.findByLabelText("E-mail"), email);
  await userEvent.type(screen.getByLabelText("Senha"), senha);
  await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
}

beforeEach(() => navegacao.push.mockClear());
afterEach(() => window.history.replaceState(null, "", "/"));

describe("Entrar no modo demonstração", () => {
  test("should_list_demo_accounts_and_warn_about_password_when_mode_is_demo", async () => {
    montarTela(<Entrar />);
    expect([await screen.findByRole("heading", { name: "Contas de demonstração" }), screen.getByText(AVISO_DEMO)].every(Boolean)).toBe(true);
  });
});

describe("Entrar no modo real", () => {
  test("should_show_only_email_and_password_when_mode_is_real", async () => {
    montarTela(<Entrar />, (r) => comoReal(r));
    await screen.findByLabelText("E-mail");
    expect([screen.queryByRole("heading", { name: "Contas de demonstração" }), screen.queryByText(AVISO_DEMO), screen.queryByRole("button", { name: /Dora Meireles/ })])
      .toEqual([null, null, null]);
  });

  test("should_offer_password_recovery_when_mode_is_real", async () => {
    montarTela(<Entrar />, (r) => comoReal(r));
    expect((await screen.findByRole("link", { name: "Esqueci a senha" })).getAttribute("href")).toBe("/entrar/recuperar");
  });

  test("should_offer_new_link_when_email_is_not_confirmed", async () => {
    const reenviar = vi.fn(async () => {});
    montarTela(<Entrar />, (r) => comoReal(r, { entrarComEmail: async () => { throw new ErroEmailNaoConfirmado(); }, reenviarConfirmacao: reenviar }));
    await entrarCom("patas@x.example", "segredo-forte");
    await userEvent.click(await screen.findByRole("button", { name: "Reenviar link de confirmação" }));
    expect([reenviar.mock.calls[0], navegacao.push.mock.calls.length]).toEqual([["patas@x.example"], 0]);
  });

  test("should_return_to_requested_page_when_sign_in_succeeds", async () => {
    window.history.replaceState(null, "", "/entrar?volta=%2Fpainel%2Finteressados");
    montarTela(<Entrar />, (r) => comoReal(r));
    await entrarCom("dora@protetora.example", "qualquer");
    await waitFor(() => expect(navegacao.push).toHaveBeenCalledWith("/painel/interessados"));
  });

  test("should_ignore_outside_return_when_sign_in_succeeds", async () => {
    window.history.replaceState(null, "", "/entrar?volta=https%3A%2F%2Fgolpe.example");
    montarTela(<Entrar />, (r) => comoReal(r));
    await entrarCom("dora@protetora.example", "qualquer");
    await waitFor(() => expect(navegacao.push).toHaveBeenCalledWith("/painel"));
  });
});

describe("Entrar com link vencido", () => {
  test("should_show_expired_link_notice_when_url_has_aviso", async () => {
    window.history.replaceState(null, "", "/entrar?aviso=link-vencido");
    montarTela(<Entrar />, (r) => comoReal(r));
    expect((await screen.findByRole("status")).textContent).toContain("Este link não vale mais.");
    window.history.replaceState(null, "", "/entrar");
  });
});
