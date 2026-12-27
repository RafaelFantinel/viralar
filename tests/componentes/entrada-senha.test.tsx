// @vitest-environment happy-dom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Activity } from "react";
import { describe, expect, test, vi } from "vitest";
import { EntradaSenha } from "@/components/comum/entrada-senha";

const tipo = () => screen.getByLabelText<HTMLInputElement>("Senha").type;
const formulario = (aoEnviar = vi.fn()) => <form onSubmit={aoEnviar}><label htmlFor="s">Senha</label><EntradaSenha id="s" /></form>;

describe("EntradaSenha", () => {
  test("should_show_and_hide_password_when_eye_is_clicked", async () => {
    render(formulario());
    const vistos = [tipo()];
    await userEvent.click(screen.getByRole("button", { name: "Mostrar senha" }));
    vistos.push(tipo());
    await userEvent.click(screen.getByRole("button", { name: "Ocultar senha" }));
    expect([...vistos, tipo()]).toEqual(["password", "text", "password"]);
  });

  test("should_keep_text_and_not_submit_when_eye_is_clicked", async () => {
    const enviar = vi.fn();
    render(formulario(enviar));
    await userEvent.type(screen.getByLabelText("Senha"), "segredo-forte");
    await userEvent.click(screen.getByRole("button", { name: "Mostrar senha" }));
    expect([screen.getByLabelText<HTMLInputElement>("Senha").value, enviar.mock.calls.length]).toEqual(["segredo-forte", 0]);
  });

  test("should_hide_password_again_when_page_was_left_and_reopened", async () => {
    const pagina = (modo: "visible" | "hidden") => <Activity mode={modo}>{formulario()}</Activity>;
    const { rerender } = render(pagina("visible"));
    await userEvent.click(screen.getByRole("button", { name: "Mostrar senha" }));
    rerender(pagina("hidden"));
    rerender(pagina("visible"));
    expect(tipo()).toBe("password");
  });
});
