// @vitest-environment happy-dom
import { screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { Rodape } from "@/components/publico/moldura";
import { comoReal, montarTela } from "./apoio-telas";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push: vi.fn() }) }));

describe("Rodapé", () => {
  test("should_say_data_is_fictitious_when_mode_is_demo", async () => {
    montarTela(<Rodape />);
    expect(await screen.findByText(/Protótipo com dados fictícios/)).toBeTruthy();
  });

  test("should_not_call_itself_a_prototype_when_mode_is_real", async () => {
    montarTela(<Rodape />, (r) => comoReal(r));
    expect(await screen.findByText(/Rede colaborativa de adoção/)).toBeTruthy();
    expect(screen.queryByText(/Protótipo com dados fictícios/)).toBeNull();
  });
});
