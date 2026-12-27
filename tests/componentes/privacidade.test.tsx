// @vitest-environment happy-dom
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, test, vi } from "vitest";
import { Dialogo } from "@/components/comum/dialogo";
import { ProvedorDados } from "@/components/dados/provedor-dados";
import { DadosPessoais } from "@/components/painel/dados-pessoais";
import { Privacidade } from "@/components/publico/privacidade";
import { CHAVE_PERFIL } from "@/components/publico/perfil-salvo";
import { criarRepositorioMock } from "../apoio/mock/repositorio-mock";
import { AGORA, interesse, memoria } from "../integration/apoio";
import { montarTela } from "./apoio-telas";

const navegacao = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => navegacao }));

const avisador = { sucesso: vi.fn(), erro: vi.fn() };

describe("Privacidade", () => {
  test("should_erase_answers_and_keep_sent_requests_when_person_confirms", async () => {
    const repositorio = criarRepositorioMock(memoria(), () => AGORA);
    const id = await repositorio.vitrine.enviarInteresse("a21", interesse());
    sessionStorage.setItem(CHAVE_PERFIL, "{}");
    render(<ProvedorDados criarRepositorio={() => repositorio} avisador={avisador}><Privacidade /></ProvedorDados>);
    await userEvent.click(screen.getByRole("button", { name: "Apagar meus dados" }));
    await userEvent.click(await screen.findByRole("button", { name: "Apagar dados" }));
    await waitFor(() => expect(sessionStorage.getItem(CHAVE_PERFIL)).toBeNull());
    await repositorio.entrarComo("focinho");
    expect((await repositorio.solicitacoes.minhasSolicitacoes()).some((s) => s.id === id)).toBe(true);
  });

  test("should_delete_person_when_organization_confirms", async () => {
    const repositorio = criarRepositorioMock(memoria(), () => AGORA);
    await repositorio.entrarComo("focinho");
    const solicitacao = (await repositorio.solicitacoes.minhasSolicitacoes()).find((s) => s.id === "s1")!;
    render(<ProvedorDados criarRepositorio={() => repositorio} avisador={avisador}><DadosPessoais solicitacao={solicitacao} /></ProvedorDados>);
    await userEvent.click(screen.getByRole("button", { name: "Excluir dados da pessoa" }));
    await userEvent.click(await screen.findByRole("button", { name: "Excluir dados" }));
    await waitFor(() => expect(navegacao.push).toHaveBeenCalledWith("/painel/interessados"));
    expect((await repositorio.solicitacoes.minhasSolicitacoes()).some((s) => s.id === "s1")).toBe(false);
  });
});

describe("Foco do diálogo", () => {
  test("should_return_focus_to_opener_when_dialog_closes_with_escape", async () => {
    montarTela(<Privacidade />);
    const botao = screen.getByRole("button", { name: "Apagar meus dados" });
    botao.focus();
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("dialog");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(document.activeElement).toBe(botao));
  });

  test("should_focus_page_content_when_opener_is_gone", async () => {
    function Lista() {
      const [aberto, setAberto] = useState(false);
      const [existe, setExiste] = useState(true);
      return (
        <main id="conteudo" tabIndex={-1}>
          {existe && <button onClick={() => setAberto(true)}>Excluir item</button>}
          <Dialogo aberto={aberto} aoMudar={setAberto} titulo="Excluir?" confirmar="Sim" aoEnviar={(e) => { e.preventDefault(); setExiste(false); setAberto(false); }}>Certeza?</Dialogo>
        </main>
      );
    }
    render(<Lista />);
    await userEvent.click(screen.getByRole("button", { name: "Excluir item" }));
    await userEvent.click(await screen.findByRole("button", { name: "Sim" }));
    await waitFor(() => expect(document.activeElement?.id).toBe("conteudo"));
  });
});

describe("Aviso de privacidade", () => {
  test("should_explain_how_to_delete_sent_requests_when_person_erases_browser", async () => {
    const esquecer = vi.fn(async () => {});
    const { repositorio, mock } = montarTela(<Privacidade />, (r) => {
      return { ...r, vitrine: { ...r.vitrine, esquecerNavegador: esquecer } };
    });
    const id = await repositorio.vitrine.enviarInteresse("a21", interesse());
    expect(screen.getByText(/Pedidos de adoção já enviados ficam com a organização/)).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Apagar meus dados" }));
    await userEvent.click(await screen.findByRole("button", { name: "Apagar dados" }));
    await waitFor(() => expect(esquecer).toHaveBeenCalledOnce());
    await mock.entrarComo("focinho");
    expect((await repositorio.solicitacoes.minhasSolicitacoes()).some((s) => s.id === id)).toBe(true);
  });


  test("should_name_operator_region_and_session_cookie_when_page_opens", async () => {
    montarTela(<Privacidade />);
    expect(await screen.findByRole("heading", { name: "Onde ficam os dados" })).toBeTruthy();
    expect(screen.getByText(/no Supabase, .*como operador, em servidores na região de São Paulo/)).toBeTruthy();
    expect(screen.getByText(/cookie de sessão/)).toBeTruthy();
  });

  test("should_say_where_animal_photos_are_kept_when_page_opens", async () => {
    montarTela(<Privacidade />);
    expect(await screen.findByText(/fotos dos animais ficam no mesmo lugar\. Só as de animais na vitrine são públicas/)).toBeTruthy();
  });

  test("should_explain_robot_check_and_account_deletion_when_page_opens", async () => {
    montarTela(<Privacidade />);
    expect([await screen.findByText(/a Cloudflare confere se o envio parte de uma pessoa/), screen.getByText(/exclui a conta, tudo o que é dela é apagado/)]).toEqual([expect.anything(), expect.anything()]);
  });

  test("should_say_who_sends_emails_when_page_opens", async () => {
    montarTela(<Privacidade />);
    expect(await screen.findByText(/saem pelo Resend.*não leva seu nome/)).toBeTruthy();
  });

  test("should_not_mention_demo_when_privacy_page_opens", async () => {
    montarTela(<Privacidade />);
    await screen.findByRole("heading", { name: "Onde ficam os dados" });
    expect(screen.queryByText(/fica só neste navegador e não chega a nenhuma organização/)).toBeNull();
    expect(screen.queryByText(/na próxima vez que o .* for aberto/)).toBeNull();
    expect(screen.queryByText(/demonstração|dados fictícios/i)).toBeNull();
  });
});
