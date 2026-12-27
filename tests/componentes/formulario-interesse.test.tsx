// @vitest-environment happy-dom
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";
import type { Repositorio } from "@/application/portas";
import { ProvedorDados, type Avisador } from "@/components/dados/provedor-dados";
import { PaginaInteresse } from "@/components/publico/formulario-interesse";
import { CHAVE_PERFIL } from "@/components/publico/perfil-salvo";
import { criarRepositorioMock } from "../apoio/mock/repositorio-mock";
import { AGORA, memoria } from "../integration/apoio";

const EMAIL = "lia@exemplo.com";

function montar(repositorio: Repositorio = criarRepositorioMock(memoria(), () => AGORA)) {
  const avisador = { sucesso: vi.fn(), erro: vi.fn() } satisfies Avisador;
  render(<ProvedorDados criarRepositorio={() => repositorio} avisador={avisador}><PaginaInteresse id="a21" /></ProvedorDados>);
  return { avisador, repositorio };
}

async function preencherTudo() {
  const usuario = userEvent.setup();
  await usuario.type(await screen.findByLabelText("Nome completo"), "Lia Montes");
  await usuario.type(screen.getByLabelText("E-mail"), EMAIL);
  await usuario.type(screen.getByLabelText("WhatsApp"), "(19) 91234-5678");
  await usuario.type(screen.getByLabelText("Cidade"), "Campinas");
  await usuario.selectOptions(screen.getByLabelText("Onde você mora"), "casa_quintal");
  await usuario.selectOptions(screen.getByLabelText("Tempo que o animal ficaria sozinho por dia"), "4");
  await usuario.selectOptions(screen.getByLabelText("Ritmo da casa"), "1");
  await usuario.selectOptions(screen.getByLabelText("Experiência com animais"), "1");
  await usuario.click(screen.getByLabelText(/li o aviso de privacidade/));
  return usuario;
}

const enviar = (usuario = userEvent.setup()) => usuario.click(screen.getByRole("button", { name: "Enviar interesse" }));

describe("Formulário de interesse", () => {
  beforeEach(() => sessionStorage.clear());

  test("should_show_confirmation_when_form_is_valid", async () => {
    montar();
    await enviar(await preencherTudo());
    expect(await screen.findByRole("heading", { name: "Pronto, Lia. ONG Focinho Livre recebeu seu interesse." })).toBeTruthy();
  });

  test("should_not_mention_demo_when_interest_is_sent", async () => {
    montar();
    await enviar(await preencherTudo());
    await screen.findByRole("heading", { name: /recebeu seu interesse/ });
    expect([screen.queryByText(/demonstração/i), screen.getByText(/entra em contato pelo WhatsApp ou e-mail/)]).toEqual([null, expect.anything()]);
  });

  test("should_save_profile_for_this_tab_when_interest_is_sent", async () => {
    montar();
    await enviar(await preencherTudo());
    await screen.findByText(/recebeu seu interesse/);
    expect(JSON.parse(sessionStorage.getItem(CHAVE_PERFIL)!)).toMatchObject({ moradia: "casa_quintal", horasSozinho: 4, cidade: "Campinas" });
  });

  test("should_warn_person_when_interest_was_already_sent", async () => {
    const repositorio = criarRepositorioMock(memoria(), () => AGORA);
    const { avisador } = montar(repositorio);
    await repositorio.vitrine.enviarInteresse("a21", {
      nome: "Lia Montes", email: EMAIL, telefone: "(19) 91234-5678", mensagem: "", aceite: true, outrosAnimais: false,
      perfil: { especie: "", porte: "", moradia: "casa", horasSozinho: 4, energia: 1, experiencia: 1, criancas: false, caes: false, gatos: false, cidade: "Campinas" },
    });
    await enviar(await preencherTudo());
    await waitFor(() => expect(avisador.erro).toHaveBeenCalledWith("Você já enviou interesse por Tonha. A organização vai responder pelo contato informado."));
  });

  test("should_show_field_messages_when_required_fields_are_empty", async () => {
    montar();
    await screen.findByLabelText("Nome completo");
    await enviar();
    expect(await screen.findByText("Informe seu nome.")).toBeTruthy();
    expect(screen.getByText("Escolha o tipo de moradia.")).toBeTruthy();
    expect(screen.getByText("Marque para continuar.")).toBeTruthy();
  });

  test("should_bring_saved_answers_when_profile_exists_in_tab", async () => {
    sessionStorage.setItem(CHAVE_PERFIL, JSON.stringify({ moradia: "apartamento", horasSozinho: 6, energia: 2, experiencia: 0, criancas: true, caes: false, gatos: false, cidade: "Valinhos" }));
    montar();
    expect(((await screen.findByLabelText("Cidade")) as HTMLInputElement).value).toBe("Valinhos");
  });
});
