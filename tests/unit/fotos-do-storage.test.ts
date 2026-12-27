import { describe, expect, test } from "vitest";
import { caminhoDoEndereco } from "@/infrastructure/supabase/fotos";

const CAMINHO = "focinho/00000000-0000-4000-8000-000000000021.jpg";

describe("endereço da foto", () => {
  test.each([
    ["public", `http://localhost:54321/storage/v1/object/public/vitrine/${CAMINHO}`],
    ["signed", `http://localhost:54321/storage/v1/object/sign/fotos/${CAMINHO}?token=abc.def`],
    ["plain", CAMINHO],
  ])("should_return_path_when_address_is_%s", (_, endereco) => {
    expect(caminhoDoEndereco(endereco)).toBe(CAMINHO);
  });
});
