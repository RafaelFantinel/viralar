import { NextRequest } from "next/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { proxy } from "@/proxy";

const sessao = vi.hoisted(() => ({ claims: null as object | null }));
vi.mock("@supabase/ssr", () => ({
  createServerClient: () => ({ auth: { getClaims: async () => ({ data: sessao.claims ? { claims: sessao.claims } : null }) } }),
}));

const pedir = (caminho: string) => proxy(new NextRequest(new URL(caminho, "http://localhost:3000")));

function modoReal(claims: object | null) {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://supabase.test");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "chave-de-teste");
  sessao.claims = claims;
}

afterEach(() => vi.unstubAllEnvs());

describe("proxy", () => {
  test("should_send_to_login_keeping_the_page_when_panel_is_opened_without_session", async () => {
    modoReal(null);
    expect((await pedir("/painel/interessados?aba=novos")).headers.get("location")).toBe("http://localhost:3000/entrar?volta=%2Fpainel%2Finteressados%3Faba%3Dnovos");
  });

  test("should_let_panel_through_when_session_is_valid", async () => {
    modoReal({ sub: "conta-1" });
    expect((await pedir("/painel/animais")).headers.get("location")).toBeNull();
  });

  test("should_let_login_page_through_when_there_is_no_session", async () => {
    modoReal(null);
    expect((await pedir("/entrar")).headers.get("location")).toBeNull();
  });

  test("should_do_nothing_when_mode_is_demo", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    expect((await pedir("/painel")).headers.get("location")).toBeNull();
  });
});
