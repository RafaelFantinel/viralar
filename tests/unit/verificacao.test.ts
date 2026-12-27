import { describe, expect, test } from "vitest";
import { CHAVE_DE_TESTE, chaveDaVerificacao } from "@/lib/verificacao";

const HOSPEDADO = "https://projeto.supabase.co";

describe("chave da verificação contra robôs", () => {
  test("should_use_configured_key_when_it_exists", () => {
    expect(chaveDaVerificacao({ chave: " 0xABC ", supabase: HOSPEDADO })).toBe("0xABC");
  });

  test.each(["http://127.0.0.1:54321", "http://localhost:54321"])("should_use_test_key_when_supabase_is_%s", (supabase) => {
    expect(chaveDaVerificacao({ supabase })).toBe(CHAVE_DE_TESTE);
  });

  test.each([HOSPEDADO, "", undefined, "https://localhost.exemplo.com"])("should_have_no_key_when_supabase_is_%s", (supabase) => {
    expect(chaveDaVerificacao({ supabase })).toBeUndefined();
  });
});
