import { describe, expect, test } from "vitest";
import { exigirConfiguracao, variaveisFaltando } from "@/infrastructure/supabase/configuracao";

const COMPLETO = { NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "chave-publica" };

describe("configuração do Supabase", () => {
  test("should_list_missing_variables_when_environment_is_incomplete", () => {
    expect(variaveisFaltando({ NEXT_PUBLIC_SUPABASE_URL: " ", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "chave" })).toEqual(["NEXT_PUBLIC_SUPABASE_URL"]);
  });

  test("should_throw_clear_error_when_supabase_is_not_configured", () => {
    expect(() => exigirConfiguracao({})).toThrow(/NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY[\s\S]*npx supabase status/);
  });

  test("should_return_url_and_key_when_both_are_set", () => {
    expect(exigirConfiguracao(COMPLETO)).toEqual({ url: COMPLETO.NEXT_PUBLIC_SUPABASE_URL, chavePublica: "chave-publica" });
  });
});
