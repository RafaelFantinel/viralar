// @vitest-environment happy-dom
import { screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { Rodape } from "@/components/publico/moldura";
import { montarTela } from "./apoio-telas";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push: vi.fn() }) }));

describe("Rodapé", () => {
  test("should_present_the_network_when_footer_renders", async () => {
    montarTela(<Rodape />);
    expect(await screen.findByText(/Rede colaborativa de adoção/)).toBeTruthy();
    expect(screen.queryByText(/Protótipo com dados fictícios/)).toBeNull();
  });
});
