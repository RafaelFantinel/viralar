import { NextRequest } from "next/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { proxy } from "@/proxy";

const sessao = vi.hoisted(() => ({ claims: null as object | null }));
vi.mock("@supabase/ssr", () => ({
  createServerClient: () => ({ auth: { getClaims: async () => ({ data: sessao.claims ? { claims: sessao.claims } : null }) } }),
}));

const pedir = (caminho: string) => proxy(new NextRequest(new URL(caminho, "http://localhost:3000")));

function comSupabase(claims: object | null) {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://supabase.test");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "chave-de-teste");
  sessao.claims = claims;
}

afterEach(() => vi.unstubAllEnvs());

describe("proxy", () => {
  test("should_send_to_login_keeping_the_page_when_panel_is_opened_without_session", async () => {
    comSupabase(null);
    expect((await pedir("/painel/interessados?aba=novos")).headers.get("location")).toBe("http://localhost:3000/entrar?volta=%2Fpainel%2Finteressados%3Faba%3Dnovos");
  });

  test("should_let_panel_through_when_session_is_valid", async () => {
    comSupabase({ sub: "conta-1" });
    expect((await pedir("/painel/animais")).headers.get("location")).toBeNull();
  });

  test("should_let_login_page_through_when_there_is_no_session", async () => {
    comSupabase(null);
    expect((await pedir("/entrar")).headers.get("location")).toBeNull();
  });

  test("should_fail_with_clear_message_when_supabase_is_not_configured", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    await expect(pedir("/painel")).rejects.toThrow(/Falta configurar o Supabase: NEXT_PUBLIC_SUPABASE_URL/);
  });
});
