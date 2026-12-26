// @vitest-environment happy-dom
import { render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { ProvedorDados } from "@/components/dados/provedor-dados";
import { PerfilAnimal } from "@/components/publico/perfil-animal";
import { criarRepositorioMock } from "@/infrastructure/mock/repositorio-mock";
import { AGORA, memoria } from "../integration/apoio";

async function montar(id: string, orgLogada?: string) {
  const repositorio = criarRepositorioMock(memoria(), () => AGORA);
  if (orgLogada) await repositorio.sessao.entrar(orgLogada);
  render(<ProvedorDados criarRepositorio={() => repositorio} avisador={{ sucesso: vi.fn(), erro: vi.fn() }}><PerfilAnimal id={id} /></ProvedorDados>);
}

describe("PerfilAnimal", () => {
  test("should_show_profile_when_animal_is_in_showcase", async () => {
    await montar("a21");
    expect(await screen.findByRole("heading", { level: 1, name: "Tonha" })).toBeTruthy();
  });

  test("should_hide_private_animal_when_its_own_org_is_logged_in", async () => {
    await montar("a48", "focinho");
    expect(await screen.findByText("Este animal não está mais na vitrine")).toBeTruthy();
  });
});
