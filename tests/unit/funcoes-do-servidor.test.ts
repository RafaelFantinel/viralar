// Regras das Edge Functions, sem Deno nem rede.
import { describe, expect, test, vi } from "vitest";
import { captchaValido } from "../../supabase/functions/_shared/captcha";
import { MENSAGEM_NAO_CONFIRMADO, tratarInteresse } from "../../supabase/functions/_shared/enviar-interesse";
import { tratarExclusao } from "../../supabase/functions/_shared/excluir-conta";

const cloudflare = (corpo: object, status = 200) => vi.fn<typeof fetch>(async () => Response.json(corpo, { status }));

describe("token do Turnstile", () => {
  test("should_send_secret_and_token_only_when_checking", async () => {
    const buscar = cloudflare({ success: true });
    await captchaValido("segredo", "token", buscar);
    expect(Object.fromEntries(buscar.mock.calls[0][1]!.body as URLSearchParams)).toEqual({ secret: "segredo", response: "token" });
  });

  test("should_refuse_when_cloudflare_says_no", async () => {
    expect(await captchaValido("segredo", "inventado", cloudflare({ success: false }))).toBe(false);
  });

  test.each([["empty", ""], ["missing", undefined], ["too_long", "x".repeat(2049)]])("should_refuse_without_asking_cloudflare_when_token_is_%s", async (_, token) => {
    const buscar = cloudflare({ success: true });
    expect([await captchaValido("segredo", token, buscar), buscar.mock.calls.length]).toEqual([false, 0]);
  });

  test("should_throw_when_secret_is_not_configured", async () => {
    await expect(captchaValido(undefined, "token", cloudflare({ success: true }))).rejects.toThrow(/TURNSTILE_SECRET_KEY/);
  });

  test("should_throw_when_cloudflare_is_down", async () => {
    await expect(captchaValido("segredo", "token", cloudflare({}, 503))).rejects.toThrow(/503/);
  });
});

describe("envio de interesse", () => {
  const gravado = () => vi.fn(async () => ({ data: "s1" as unknown, error: null }));

  test("should_not_write_when_token_is_refused", async () => {
    const gravar = gravado();
    const { status, corpo } = await tratarInteresse({ verificacao: "x" }, { captchaValido: async () => false, gravar });
    expect([status, corpo, gravar.mock.calls.length]).toEqual([400, { mensagem: MENSAGEM_NAO_CONFIRMADO }, 0]);
  });

  test("should_not_write_when_check_cannot_be_done", async () => {
    const gravar = gravado();
    await expect(tratarInteresse({}, { captchaValido: async () => { throw new Error("fora do ar"); }, gravar })).rejects.toThrow("fora do ar");
    expect(gravar).not.toHaveBeenCalled();
  });

  test("should_hide_database_detail_when_error_is_not_a_rule", async () => {
    const error = { message: "violates check constraint", hint: null };
    await expect(tratarInteresse({}, { captchaValido: async () => true, gravar: async () => ({ data: null, error }) })).rejects.toThrow("violates check constraint");
  });

  test("should_return_id_when_token_is_valid", async () => {
    expect(await tratarInteresse({ animalId: "a21" }, { captchaValido: async () => true, gravar: gravado() })).toEqual({ status: 200, corpo: { id: "s1" } });
  });
});

describe("exclusão de conta", () => {
  function montar(falhaEm?: string) {
    const passos: string[] = [];
    const passo = (nome: string) => async () => { if (nome === falhaEm) throw new Error(nome); passos.push(nome); };
    const d = {
      usuario: async () => ({ id: "u1", email: "a@b.example" }), senhaConfere: async (_: string, senha: string) => senha === "certa", orgDe: async (): Promise<string | null> => "focinho",
      apagarFotos: passo("fotos"), apagarOrganizacao: passo("organizacao"), apagarConta: passo("conta"),
    };
    return { d, passos };
  }

  test("should_delete_photos_then_data_then_account_when_password_is_right", async () => {
    const { d, passos } = montar();
    await tratarExclusao({ senha: "certa" }, d);
    expect(passos).toEqual(["fotos", "organizacao", "conta"]);
  });

  test("should_keep_account_when_data_deletion_fails", async () => {
    const { d, passos } = montar("organizacao");
    await expect(tratarExclusao({ senha: "certa" }, d)).rejects.toThrow("organizacao");
    expect(passos).toEqual(["fotos"]);
  });

  test.each([["wrong", { senha: "errada" }], ["missing", null]])("should_delete_nothing_when_password_is_%s", async (_, corpo) => {
    const { d, passos } = montar();
    expect([(await tratarExclusao(corpo, d)).status, passos]).toEqual([400, []]);
  });
});
