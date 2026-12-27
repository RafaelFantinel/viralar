// @vitest-environment happy-dom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import ErroPublico from "@/app/(publico)/error";
import ErroNoPainel from "@/app/painel/error";
import NaoEncontradaNoPainel from "@/app/painel/not-found";
import NaoEncontrada from "@/app/not-found";
import { CascaPainel } from "@/components/painel/casca";
import { Interessado } from "@/components/painel/interessado";
import { PerfilAnimal } from "@/components/publico/perfil-animal";
import { novoRepositorio } from "../integration/apoio";
import { montarTela } from "./apoio-telas";

const rota = vi.hoisted(() => ({ id: "" }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), usePathname: () => "/", useParams: () => rota, useSearchParams: () => new URLSearchParams(),
}));

const titulo = (name: string) => screen.findByRole("heading", { level: 1, name });
const destino = (name: string) => screen.getByRole("link", { name }).getAttribute("href");

describe("endereço inexistente", () => {
  test("should_offer_showcase_and_sign_in_when_public_address_does_not_exist", async () => {
    montarTela(<NaoEncontrada />);
    await titulo("Página não encontrada");
    expect([destino("Ver animais para adoção"), screen.getAllByRole("link", { name: "Entrar no painel" })[0].getAttribute("href")]).toEqual(["/", "/entrar"]);
  });

  test("should_offer_panel_home_when_panel_address_does_not_exist", async () => {
    render(<NaoEncontradaNoPainel />);
    await titulo("Página não encontrada");
    expect(destino("Voltar ao início")).toBe("/painel");
  });
});

describe("falha inesperada", () => {
  const falha = new Error("relation public.animais does not exist");
  let registro: ReturnType<typeof vi.spyOn>;
  beforeEach(() => { registro = vi.spyOn(console, "error").mockImplementation(() => {}); });
  afterEach(() => { vi.restoreAllMocks(); });

  test.each([["public", ErroPublico, "Ver animais para adoção"], ["panel", ErroNoPainel, "Voltar ao início"]])("should_hide_details_and_log_error_when_%s_screen_fails", async (_, Tela, volta) => {
    render(<Tela error={falha} retry={vi.fn()} />);
    await titulo("Algo deu errado");
    expect([screen.queryByText(/relation public/), screen.getByRole("link", { name: volta }) !== null, registro.mock.calls.some((c: unknown[]) => c.includes(falha))]).toEqual([null, true, true]);
  });

  test("should_try_again_when_person_asks", async () => {
    const retry = vi.fn();
    render(<ErroNoPainel error="texto lançado, sem Error" retry={retry} />);
    await userEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(retry).toHaveBeenCalledOnce();
  });
});

describe("registro inexistente", () => {
  test("should_say_animal_left_showcase_when_id_does_not_exist", async () => {
    montarTela(<PerfilAnimal id="xyz" />);
    expect(await titulo("Este animal não está mais na vitrine")).toBeTruthy();
  });

  test.each([["belongs_to_focinho", "s1"], ["does_not_exist", "xyz"]])("should_show_same_message_when_request_%s", async (_, id) => {
    rota.id = id;
    const dora = await novoRepositorio("dora");
    montarTela(<CascaPainel caminho="/painel/interessados"><Interessado /></CascaPainel>, () => dora);
    expect(await titulo("Não encontramos este registro")).toBeTruthy();
  });
});
