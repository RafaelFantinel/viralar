// @vitest-environment happy-dom
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import type { Repositorio } from "@/application/portas";
import { ProvedorDados, type Avisador } from "@/components/dados/provedor-dados";
import { Ajustes } from "@/components/painel/ajustes";
import { CascaPainel } from "@/components/painel/casca";
import { Inicio } from "@/components/painel/inicio";
import { Interessados } from "@/components/painel/interessados";
import { NovoAnimal } from "@/components/painel/formulario-animal";
import { Cadastro } from "@/components/publico/cadastro";
import { Entrar } from "@/components/publico/entrar";
import { criarRepositorioMock } from "@/infrastructure/mock/repositorio-mock";
import { AGORA, memoria } from "../integration/apoio";
import { comoReal } from "./apoio-telas";

const navegacao = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => navegacao, usePathname: () => "/painel", useSearchParams: () => new URLSearchParams(), useParams: () => ({}) }));

async function montar(conteudo: ReactNode, orgId?: string, ajustar: (r: Repositorio) => Repositorio = (r) => r) {
  const repositorio: Repositorio = ajustar(criarRepositorioMock(memoria(), () => AGORA));
  if (orgId) await repositorio.sessao.entrar(orgId);
  const avisador = { sucesso: vi.fn(), erro: vi.fn() } satisfies Avisador;
  render(<ProvedorDados criarRepositorio={() => repositorio} avisador={avisador}>{conteudo}</ProvedorDados>);
  return { repositorio, avisador };
}

describe("Guarda do painel", () => {
  beforeEach(() => { navegacao.replace.mockClear(); navegacao.push.mockClear(); });

  test("should_redirect_to_sign_in_when_there_is_no_session", async () => {
    await montar(<CascaPainel caminho="/painel/interessados"><p>Dados do painel</p></CascaPainel>);
    await waitFor(() => expect(navegacao.replace).toHaveBeenCalledWith("/entrar"));
  });

  test("should_not_show_panel_content_when_there_is_no_session", async () => {
    await montar(<CascaPainel caminho="/painel/interessados"><p>Dados do painel</p></CascaPainel>);
    await waitFor(() => expect(navegacao.replace).toHaveBeenCalled());
    // A tela fica na árvore (o Next precisa renderizar o segmento), mas oculta.
    expect(screen.getByText("Dados do painel").closest("[hidden]")).not.toBeNull();
  });

  test("should_show_panel_and_unread_count_when_organization_is_signed_in", async () => {
    await montar(<CascaPainel caminho="/painel"><p>Dados do painel</p></CascaPainel>, "focinho");
    expect(await screen.findByText("Dados do painel")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Notificações, 3 não lidas" })).toBeTruthy();
  });
});

// No modo real a sessão vem da rede e pode chegar depois dos dados da tela, que ficam montados enquanto isso.
function sessaoAtrasada(r: Repositorio): { repositorio: Repositorio; liberar: () => void } {
  let liberar = () => {};
  const espera = new Promise<void>((resolve) => { liberar = resolve; });
  const orgAtual = async () => { await espera; return r.sessao.orgAtual(); };
  return { repositorio: { ...r, sessao: { ...r.sessao, orgAtual } }, liberar };
}

describe("Sessão que chega depois dos dados", () => {
  test("should_wait_for_session_and_show_home_when_screen_data_arrives_first", async () => {
    let liberar = () => {};
    await montar(<CascaPainel caminho="/painel"><Inicio /></CascaPainel>, "focinho", (r) => {
      const atrasada = sessaoAtrasada(r);
      liberar = atrasada.liberar;
      return atrasada.repositorio;
    });
    await new Promise((r) => setTimeout(r, 50));
    liberar();
    expect(await screen.findByRole("heading", { name: "Início" })).toBeTruthy();
  });

  test("should_wait_for_session_and_show_form_when_new_animal_opens_first", async () => {
    let liberar = () => {};
    await montar(<CascaPainel caminho="/painel/animais/novo"><NovoAnimal /></CascaPainel>, "focinho", (r) => {
      const atrasada = sessaoAtrasada(r);
      liberar = atrasada.liberar;
      return atrasada.repositorio;
    });
    await new Promise((r) => setTimeout(r, 50));
    liberar();
    expect(await screen.findByRole("button", { name: "Cadastrar animal" })).toBeTruthy();
  });
});

describe("Quadro de interessados", () => {
  // Com um diálogo aberto o resto da página fica aria-hidden; a coluna continua lá.
  const coluna = (nome: string) => within(screen.getByRole("region", { name: nome, hidden: true }));

  test("should_move_card_to_column_when_stage_is_chosen_in_selector", async () => {
    await montar(<CascaPainel caminho="/painel/interessados"><Interessados /></CascaPainel>, "focinho");
    await userEvent.selectOptions(await screen.findByLabelText("Etapa de Renata Campos"), "analise");
    await waitFor(() => expect(coluna("Em análise").queryByText("Renata Campos")).toBeTruthy());
  });

  test("should_ask_for_reason_and_keep_card_when_closing_is_chosen", async () => {
    await montar(<CascaPainel caminho="/painel/interessados"><Interessados /></CascaPainel>, "focinho");
    await userEvent.selectOptions(await screen.findByLabelText("Etapa de Renata Campos"), "encerrada");
    expect(await screen.findByRole("dialog", { name: "Encerrar solicitação de Renata Campos" })).toBeTruthy();
    expect(coluna("Novas").getByText("Renata Campos")).toBeTruthy();
  });

  test("should_show_only_own_requests_when_organization_opens_board", async () => {
    await montar(<CascaPainel caminho="/painel/interessados"><Interessados /></CascaPainel>, "dora");
    await screen.findByText("Vânia Lopes");
    expect(screen.queryByText("Renata Campos")).toBeNull();
  });
});

describe("Entrar e criar ambiente", () => {
  beforeEach(() => navegacao.push.mockClear());

  test("should_open_panel_when_demo_account_is_chosen", async () => {
    const { repositorio } = await montar(<Entrar />);
    await userEvent.click(await screen.findByRole("button", { name: /Dora Meireles/ }));
    await waitFor(() => expect(navegacao.push).toHaveBeenCalledWith("/painel"));
    expect((await repositorio.sessao.orgAtual())?.id).toBe("dora");
  });

  test("should_stay_and_warn_when_email_is_unknown", async () => {
    const { avisador } = await montar(<Entrar />);
    await userEvent.type(await screen.findByLabelText("E-mail"), "ninguem@exemplo.com");
    await userEvent.type(screen.getByLabelText("Senha"), "qualquer");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
    await waitFor(() => expect(avisador.erro).toHaveBeenCalledWith(expect.stringMatching(/^Não foi possível entrar/)));
    expect(navegacao.push).not.toHaveBeenCalled();
  });

  test("should_refuse_new_environment_when_email_is_taken", async () => {
    const { avisador } = await montar(<Cadastro />);
    const usuario = userEvent.setup();
    await usuario.type(screen.getByLabelText("Nome que aparece na vitrine"), "Patas do Sul");
    await usuario.type(screen.getByLabelText("Pessoa responsável"), "Lia Montes");
    await usuario.type(screen.getByLabelText("Cidade"), "Pelotas");
    await usuario.type(screen.getByLabelText("Estado (sigla)"), "rs");
    await usuario.type(screen.getByLabelText("WhatsApp"), "(53) 91234-5678");
    await usuario.type(screen.getByLabelText("E-mail de acesso"), "dora@protetora.example");
    await usuario.type(screen.getByLabelText("Senha"), "segredo-forte");
    await usuario.type(screen.getByLabelText("Repita a senha"), "segredo-forte");
    await usuario.click(screen.getByRole("button", { name: "Criar ambiente" }));
    await waitFor(() => expect(avisador.erro).toHaveBeenCalledWith(expect.stringMatching(/^Já existe uma conta com este e-mail/)));
  });
});

describe("Sessão e modo no painel", () => {
  beforeEach(() => { navegacao.replace.mockClear(); navegacao.push.mockClear(); });

  test("should_save_nothing_and_go_to_sign_in_when_session_ended_elsewhere", async () => {
    const { repositorio } = await montar(<CascaPainel caminho="/painel/ajustes"><Ajustes /></CascaPainel>, "focinho");
    const nome = await screen.findByLabelText("Nome na vitrine");
    await repositorio.sessao.sair(); // encerrada fora da tela, sem avisar o app
    await userEvent.clear(nome);
    await userEvent.type(nome, "Nome Novo");
    await userEvent.click(screen.getByRole("button", { name: "Salvar ajustes" }));
    await waitFor(() => expect(navegacao.replace).toHaveBeenCalledWith("/entrar"));
    await repositorio.sessao.entrar("focinho");
    expect((await repositorio.sessao.orgAtual())?.nome).not.toBe("Nome Novo");
  });

  test("should_offer_restart_when_mode_is_demo", async () => {
    await montar(<CascaPainel caminho="/painel/ajustes"><Ajustes /></CascaPainel>, "focinho");
    expect(await screen.findByRole("button", { name: "Recomeçar" })).toBeTruthy();
  });

  test("should_hide_restart_when_mode_is_real", async () => {
    await montar(<CascaPainel caminho="/painel/ajustes"><Ajustes /></CascaPainel>, "focinho", (r) => comoReal(r));
    await screen.findByRole("button", { name: "Salvar ajustes" });
    expect(screen.queryByRole("button", { name: "Recomeçar" })).toBeNull();
  });
});
