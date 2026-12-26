// @vitest-environment happy-dom
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, test, vi } from "vitest";
import type { Repositorio } from "@/application/portas";
import { ProvedorDados, type Avisador } from "@/components/dados/provedor-dados";
import { Vitrine } from "@/components/publico/vitrine";
import { filtrarAnimais } from "@/domain/filtros";
import { criarRepositorioMock } from "@/infrastructure/mock/repositorio-mock";
import { AGORA, memoria } from "../integration/apoio";

/** Faz o papel do navegador: guarda o endereço que a vitrine escreve e o devolve para ela. */
function ComEndereco({ inicial, aoMudar }: { inicial: string; aoMudar: (consulta: string) => void }) {
  const [parametros, setParametros] = useState(() => new URLSearchParams(inicial));
  return <Vitrine parametros={parametros} aoMudarEndereco={(c) => { aoMudar(c); setParametros(new URLSearchParams(c)); }} />;
}

function montar(inicial = "") {
  const repositorio: Repositorio = criarRepositorioMock(memoria(), () => AGORA);
  const aoMudar = vi.fn();
  const avisador = { sucesso: vi.fn(), erro: vi.fn() } satisfies Avisador;
  render(<ProvedorDados criarRepositorio={() => repositorio} avisador={avisador}><ComEndereco inicial={inicial} aoMudar={aoMudar} /></ProvedorDados>);
  return { repositorio, aoMudar };
}

const contagem = () => screen.findByText(/encontrad[oa]s?$/);

describe("Vitrine", () => {
  test("should_check_filters_from_address_when_page_opens_with_them", async () => {
    montar("especie=gato&cidade=Valinhos");
    const gatos = await screen.findByRole("checkbox", { name: "Gatos", checked: true });
    expect((gatos as HTMLInputElement).name).toBe("especie");
  });

  test("should_list_only_matching_animals_when_address_has_filters", async () => {
    const { repositorio } = montar("especie=gato&cidade=Valinhos");
    const esperado = filtrarAnimais(await repositorio.vitrine.vitrine(), { especie: ["gato"], cidade: ["Valinhos"] }, await repositorio.vitrine.organizacoes()).length;
    expect((await contagem()).textContent).toBe(`${esperado} animais encontrados`);
  });

  test("should_write_filter_to_address_when_person_checks_it", async () => {
    const { aoMudar } = montar();
    await userEvent.click(await screen.findByRole("checkbox", { name: "Cães" }));
    expect(aoMudar).toHaveBeenLastCalledWith("especie=cao");
  });

  test("should_clear_address_when_person_clears_filters", async () => {
    const { aoMudar } = montar("especie=gato&busca=lua&favoritos=1");
    await userEvent.click(await screen.findByRole("button", { name: "Limpar" }));
    expect(aoMudar).toHaveBeenLastCalledWith("");
  });

  test("should_show_empty_favorites_when_person_has_none", async () => {
    montar("favoritos=1");
    expect(await screen.findByText("Nenhum favorito ainda")).toBeTruthy();
  });

  test("should_keep_animal_in_favorites_list_when_heart_is_pressed", async () => {
    montar("favoritos=1");
    await screen.findByText("Nenhum favorito ainda");
    await userEvent.click(screen.getByRole("button", { name: "Favoritos" }));
    await userEvent.click(await screen.findByRole("button", { name: "Favoritar Bento" }));
    await userEvent.click(screen.getByRole("button", { name: "Favoritos" }));
    await waitFor(async () => expect((await contagem()).textContent).toBe("1 animal encontrado"));
  });

  test("should_show_twelve_more_when_person_asks_for_more", async () => {
    montar();
    await userEvent.click(await screen.findByRole("button", { name: /^Mostrar mais/ }));
    expect(screen.getAllByRole("button", { name: /^Favoritar / })).toHaveLength(24);
  });
});
