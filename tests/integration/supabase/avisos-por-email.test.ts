// Quem o banco manda avisar por e-mail, e a função que envia. Aqui nada sai: a pilha local não tem a chave do Resend.
import { afterAll, beforeEach, describe, expect, test } from "vitest";
import { ambienteLocal, clienteAdmin, clienteDaConta, clienteVisitante, consultarSql, EMAILS_SEED, recriarDados } from "./ambiente";

const HORA = 60 * 60 * 1000;
interface Aviso { org_id: string; email: string; interesses: number; rede: number; ids: string[] }

async function conferir<T>(pedido: PromiseLike<{ data: T; error: { message: string } | null }>): Promise<T> {
  const { data, error } = await pedido;
  if (error) throw new Error(error.message);
  return data;
}
const notificar = (id: string, org: string, extra: object = {}) =>
  conferir(clienteAdmin().from("notificacoes").insert({ id, org_id: org, tipo: "interesse", texto: "{pessoa} quer adotar Tonha", detalhe: "Zuleica Prates", link: "/painel/interessados/x", ...extra }));
const pendentes = async () => ((await conferir(clienteAdmin().rpc("avisos_pendentes"))) as Aviso[]).sort((a, b) => a.org_id.localeCompare(b.org_id));
const situacao = async (id: string) => (await conferir(clienteAdmin().from("notificacoes").select("email_situacao").eq("id", id).single()))!.email_situacao;
const chamarFuncao = (token?: string) =>
  fetch(`${ambienteLocal().API_URL}/functions/v1/enviar-avisos`, { method: "POST", headers: token ? { Authorization: `Bearer ${token}` } : {}, body: "{}" });

beforeEach(async () => {
  await recriarDados();
  await conferir(clienteAdmin().from("notificacoes").delete().neq("id", ""));
  await Promise.all(["focinho", "dora"].map((org) => conferir(clienteAdmin().from("organizacoes_contato").update({ canais: { painel: true, email: true, whatsapp: false } }).eq("org_id", org))));
});
afterAll(recriarDados);

describe("quem é avisado", () => {
  test("should_group_by_org_without_personal_data_when_there_are_several", async () => {
    await Promise.all([notificar("f1", "focinho"), notificar("f2", "focinho"), notificar("f3", "focinho", { tipo: "rede" }), notificar("d1", "dora")]);
    expect(await pendentes()).toEqual([
      { org_id: "dora", email: EMAILS_SEED.dora, interesses: 1, rede: 0, ids: ["d1"] },
      { org_id: "focinho", email: EMAILS_SEED.focinho, interesses: 2, rede: 1, ids: ["f1", "f2", "f3"] },
    ]);
  });

  test("should_dismiss_only_the_org_that_turned_email_off", async () => {
    await conferir(clienteAdmin().from("organizacoes_contato").update({ canais: { painel: true, email: false, whatsapp: false } }).eq("org_id", "focinho"));
    await Promise.all([notificar("f1", "focinho"), notificar("d1", "dora")]);
    expect([(await pendentes()).map((a) => a.org_id), await situacao("f1")]).toEqual([["dora"], "dispensado"]);
  });

  test("should_dismiss_when_already_read_or_too_old", async () => {
    await Promise.all([notificar("lida", "focinho", { lida: true }), notificar("antiga", "focinho", { data: new Date(Date.now() - 25 * HORA).toISOString() })]);
    expect([await pendentes(), await situacao("lida"), await situacao("antiga")]).toEqual([[], "dispensado", "dispensado"]);
  });

  test("should_wait_an_hour_when_org_was_just_notified", async () => {
    await notificar("f1", "focinho");
    await conferir(clienteAdmin().rpc("registrar_avisos", { p_ids: ["f1"], p_situacao: "enviado" }));
    await notificar("f2", "focinho");
    const naHora = await pendentes();
    await conferir(clienteAdmin().from("notificacoes").update({ email_em: new Date(Date.now() - 1.1 * HORA).toISOString() }).eq("id", "f1"));
    expect([naHora, (await pendentes()).map((a) => a.ids)]).toEqual([[], [["f2"]]]);
  });
});

describe("função e agendamento", () => {
  test.each([undefined, "errado"])("should_refuse_when_token_is_%s", async (token) => {
    expect((await chamarFuncao(token)).status).toBe(401);
  });

  test("should_keep_pending_when_sending_is_not_possible", async () => {
    await notificar("f1", "focinho");
    const { status } = await chamarFuncao("so-para-testes-locais");
    expect([status, await situacao("f1")]).toEqual([500, "pendente"]);
  });

  test.each(["avisos_pendentes", "registrar_avisos"])("should_deny_%s_when_caller_is_visitor_or_account", async (funcao) => {
    const parametros = funcao === "registrar_avisos" ? { p_ids: ["f1"], p_situacao: "enviado" } : {};
    const respostas = await Promise.all([clienteVisitante(), await clienteDaConta(EMAILS_SEED.dora)].map((c) => c.rpc(funcao, parametros)));
    expect(respostas.map((r) => r.error?.code)).toEqual(["42501", "42501"]);
  });

  test("should_run_every_five_minutes_and_do_nothing_when_vault_is_empty", async () => {
    await notificar("f1", "focinho");
    const [rotina] = consultarSql("select schedule, active from cron.job where jobname = 'disparar-avisos'");
    consultarSql("select interno.disparar_avisos() is null as ok");
    expect([rotina, consultarSql("select count(*)::int as n from net.http_request_queue")]).toEqual([{ schedule: "*/5 * * * *", active: true }, [{ n: 0 }]]);
  });
});
