import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, test, vi } from "vitest";
import { destinoDoLink } from "@/infrastructure/supabase/servidor";

const VENCIDO = "/entrar?aviso=link-vencido";

function clienteQue(erro: boolean) {
  const verifyOtp = vi.fn(async () => ({ error: erro ? { message: "expired" } : null }));
  return { cliente: { auth: { verifyOtp } } as unknown as SupabaseClient, verifyOtp };
}

describe("destinoDoLink", () => {
  test("should_open_panel_when_signup_link_is_valid", async () => {
    expect(await destinoDoLink(clienteQue(false).cliente, "hash", "email")).toBe("/painel");
  });

  test("should_open_new_password_screen_when_recovery_link_is_valid", async () => {
    expect(await destinoDoLink(clienteQue(false).cliente, "hash", "recovery")).toBe("/entrar/nova-senha");
  });

  test("should_show_expired_notice_when_link_was_already_used", async () => {
    expect(await destinoDoLink(clienteQue(true).cliente, "hash", "email")).toBe(VENCIDO);
  });

  test("should_not_call_auth_when_type_is_unknown", async () => {
    const { cliente, verifyOtp } = clienteQue(false);
    expect([await destinoDoLink(cliente, "hash", "invite"), verifyOtp.mock.calls.length]).toEqual([VENCIDO, 0]);
  });

  test("should_show_expired_notice_when_token_is_missing", async () => {
    expect(await destinoDoLink(clienteQue(false).cliente, null, "email")).toBe(VENCIDO);
  });

  test("should_show_expired_notice_when_mode_is_demo", async () => {
    expect(await destinoDoLink(null, "hash", "email")).toBe(VENCIDO);
  });
});
