// Regras do aviso por e-mail, sem Deno, banco nem rede.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, test, vi } from "vitest";
import { MARCA } from "@/domain/marca";
import { MARCA as MARCA_DA_FUNCAO, montarMensagem, tratarAvisos, type AvisoPendente, type Envio, type Mensagem } from "../../supabase/functions/_shared/enviar-avisos";
import { enviarPeloResend } from "../../supabase/functions/_shared/resend";
import { segredoConfere, SEGREDOS_DE_TESTE, segredoDoAmbiente } from "../../supabase/functions/_shared/segredo";

const aviso = (org: string, extra: Partial<AvisoPendente> = {}): AvisoPendente => ({ org_id: org, email: `${org}@ong.org.br`, interesses: 1, rede: 0, ids: [`${org}-1`], ...extra });

function montar(pendentes: AvisoPendente[], respostas: Envio[] = []) {
  const enviar = vi.fn<(mensagem: Mensagem) => Promise<Envio>>(async () => respostas.shift() ?? "enviado");
  const registrar = vi.fn(async () => {});
  const buscarPendentes = vi.fn(async () => pendentes);
  return { enviar, registrar, buscarPendentes, rodar: (autorizado = true) => tratarAvisos({ autorizado, pendentes: buscarPendentes, enviar, registrar, enderecoDoApp: "https://app.org.br/" }) };
}

afterEach(() => vi.restoreAllMocks());

describe("rodada de avisos", () => {
  test("should_read_nothing_when_caller_is_not_authorized", async () => {
    const m = montar([aviso("a")]);
    expect([(await m.rodar(false)).status, m.buscarPendentes.mock.calls.length]).toEqual([401, 0]);
  });

  test("should_mark_as_sent_only_the_org_that_received", async () => {
    const m = montar([aviso("a"), aviso("b")], ["falhou", "enviado"]);
    const { corpo } = await m.rodar();
    expect([corpo, m.registrar.mock.calls]).toEqual([{ enviados: 1, falhas: 1 }, [[["b-1"], "enviado"]]]);
  });

  test("should_stop_when_provider_quota_is_over", async () => {
    const m = montar([aviso("a"), aviso("b")], ["limite"]);
    await m.rodar();
    expect([m.enviar.mock.calls.length, m.registrar.mock.calls.length]).toEqual([1, 0]);
  });

  test.each(["dora@protetora.example", "x@example.com"])("should_dismiss_without_sending_when_address_is_%s", async (email) => {
    const m = montar([aviso("a", { email })]);
    await m.rodar();
    expect([m.enviar.mock.calls.length, m.registrar.mock.calls]).toEqual([0, [[["a-1"], "dispensado"]]]);
  });

  test("should_repeat_key_only_when_notifications_are_the_same", async () => {
    const m = montar([aviso("a"), aviso("a"), aviso("a", { ids: ["a-1", "a-2"] })]);
    await m.rodar();
    const [primeira, repetida, outra] = m.enviar.mock.calls.map(([mensagem]) => mensagem.chave);
    expect([primeira === repetida, primeira === outra]).toEqual([true, false]);
  });
});

describe("conteúdo", () => {
  test("should_use_app_brand_when_message_is_built", () => expect(MARCA_DA_FUNCAO).toBe(MARCA));

  test("should_count_and_link_to_panel_when_there_are_several", () => {
    const { assunto, texto } = montarMensagem(aviso("a", { interesses: 3, rede: 1 }), "https://app.org.br/");
    expect([assunto, texto.includes("https://app.org.br/painel/notificacoes")]).toEqual([`${MARCA}: 3 novos interesses em adoção e 1 mensagem da rede`, true]);
  });
});

describe("Resend", () => {
  const mensagem = { para: "a@ong.org.br", assunto: "A", texto: "t", html: "h", chave: "k" };

  test("should_send_idempotency_key_when_posting", async () => {
    const buscar = vi.fn<typeof fetch>(async () => Response.json({ id: "1" }));
    const envio = await enviarPeloResend("chave", "ViraLar <avisos@app.org.br>", mensagem, buscar);
    const { headers, body } = buscar.mock.calls[0][1]!;
    expect([envio, (headers as Record<string, string>)["Idempotency-Key"], JSON.parse(body as string)]).toEqual(["enviado", "k", { from: "ViraLar <avisos@app.org.br>", to: ["a@ong.org.br"], subject: "A", text: "t", html: "h" }]);
  });

  test.each([[429, "limite"], [403, "falhou"], [500, "falhou"]])("should_translate_answer_when_status_is_%i", async (status, esperado) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await enviarPeloResend("c", "r", mensagem, async () => Response.json({}, { status }))).toBe(esperado);
  });

  test("should_fail_without_logging_address_when_network_is_down", async () => {
    const registro = vi.spyOn(console, "error").mockImplementation(() => {});
    const envio = await enviarPeloResend("c", "r", mensagem, async () => { throw new TypeError("falha com a@ong.org.br"); });
    expect([envio, JSON.stringify(registro.mock.calls).includes("a@ong.org.br")]).toEqual(["falhou", false]);
  });
});

describe("token do agendamento", () => {
  test.each([["segredo", "segredo", true], ["segredo", "segredO", false], ["segredo", "", false], [undefined, "x", false], ["", "", false]])("should_compare_%s_with_%s", (esperado, recebido, confere) => {
    expect(segredoConfere(esperado, recebido)).toBe(confere);
  });
});

describe("segredo de teste", () => {
  test.each(SEGREDOS_DE_TESTE)("should_refuse_%s_when_project_is_hosted", (valor) => {
    expect(() => segredoDoAmbiente(valor, "https://projeto.supabase.co")).toThrow(/Segredo de teste/);
  });

  test("should_accept_test_value_when_supabase_is_local", () => {
    expect(segredoDoAmbiente(SEGREDOS_DE_TESTE[0], "http://supabase_kong_viralar:8000")).toBe(SEGREDOS_DE_TESTE[0]);
  });

  test("should_know_every_secret_when_config_has_test_values", () => {
    const [, bloco] = readFileSync("supabase/config.jsonc", "utf8").match(/^ {4}"secrets": \{([\s\S]*?)\}/m)!;
    expect([...bloco.matchAll(/^\s*"[A-Z_]+": "([^"]+)"/gm)].map((m) => m[1])).toEqual(SEGREDOS_DE_TESTE);
  });
});
