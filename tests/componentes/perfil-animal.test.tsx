// @vitest-environment happy-dom
import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, test, vi } from "vitest";
import { ProvedorDados } from "@/components/dados/provedor-dados";
import { montarPerfil } from "@/components/publico/dados-perfil";
import { PerfilAnimal } from "@/components/publico/perfil-animal";
import { criarRepositorioMock } from "../apoio/mock/repositorio-mock";
import { AGORA, memoria } from "../integration/apoio";

async function montar(id: string, orgLogada?: string) {
  const repositorio = criarRepositorioMock(memoria(), () => AGORA);
  if (orgLogada) await repositorio.entrarComo(orgLogada);
  render(<ProvedorDados criarRepositorio={() => repositorio} avisador={{ sucesso: vi.fn(), erro: vi.fn() }}><PerfilAnimal id={id} /></ProvedorDados>);
}

const lerNoServidor = async () => {
  const { vitrine } = criarRepositorioMock(memoria(), () => AGORA);
  const [animal, animais, organizacoes] = await Promise.all([vitrine.animalPublico("a21"), vitrine.vitrine(), vitrine.organizacoes()]);
  return montarPerfil(animal!, { animais, organizacoes, agora: AGORA });
};

describe("PerfilAnimal", () => {
  test("should_have_profile_in_html_when_server_already_read_it", async () => {
    const inicial = await lerNoServidor();
    const html = renderToString(<ProvedorDados criarRepositorio={() => criarRepositorioMock(memoria())}><PerfilAnimal id="a21" inicial={inicial} /></ProvedorDados>);
    expect(html).toMatch(/<h1[^>]*>Tonha<\/h1>/);
  });

  test("should_replace_cached_profile_when_animal_left_the_showcase", async () => {
    const inicial = await lerNoServidor();
    const repositorio = criarRepositorioMock(memoria(), () => AGORA);
    await repositorio.entrarComo("focinho");
    await repositorio.animais.mudarStatus("a21", "reservado");
    render(<ProvedorDados criarRepositorio={() => repositorio} avisador={{ sucesso: vi.fn(), erro: vi.fn() }}><PerfilAnimal id="a21" inicial={inicial} /></ProvedorDados>);
    expect(await screen.findByText("Este animal não está mais na vitrine")).toBeTruthy();
  });

  test("should_send_only_cited_organizations_when_profile_is_built", async () => {
    const { animal, semelhantes, orgPorId } = await lerNoServidor();
    expect(new Set(Object.keys(orgPorId))).toEqual(new Set([animal, ...semelhantes].map((a) => a.orgId)));
  });

  test("should_show_profile_when_animal_is_in_showcase", async () => {
    await montar("a21");
    expect(await screen.findByRole("heading", { level: 1, name: "Tonha" })).toBeTruthy();
  });

  test("should_hide_private_animal_when_its_own_org_is_logged_in", async () => {
    await montar("a48", "focinho");
    expect(await screen.findByText("Este animal não está mais na vitrine")).toBeTruthy();
  });
});
