import { describe, expect, test } from "vitest";
import { destinoSeguro, entrarVoltandoPara } from "@/components/publico/destino";

describe("destino depois de entrar", () => {
  test("should_return_to_requested_panel_page_when_it_is_inside_the_panel", () => {
    expect(destinoSeguro("/painel/interessados")).toBe("/painel/interessados");
  });

  test.each(["https://golpe.example/painel", "//golpe.example", "/painelfalso", "/\\golpe.example", "/entrar"])("should_go_to_panel_home_when_return_is_%s", (volta) => {
    expect(destinoSeguro(volta)).toBe("/painel");
  });

  test("should_go_to_panel_home_when_there_is_no_return", () => {
    expect(destinoSeguro(null)).toBe("/painel");
  });

  test("should_encode_return_when_building_sign_in_address", () => {
    expect(entrarVoltandoPara("/painel/animais/a21")).toBe("/entrar?volta=%2Fpainel%2Fanimais%2Fa21");
  });
});
