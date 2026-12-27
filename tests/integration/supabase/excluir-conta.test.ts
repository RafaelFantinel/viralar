// Exclusão da conta pela Edge Function: senha, arquivos, conta e quem pode pedir.
import type { SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeEach, describe, expect, test } from "vitest";
import { MENSAGEM_SENHA_ERRADA } from "../../../supabase/functions/_shared/excluir-conta";
import { clienteAdmin, clienteDaConta, clienteVisitante, EMAILS_SEED, recriarDados, SENHA_SEED } from "./ambiente";

const excluir = async (cliente: SupabaseClient, senha: string) => {
  const { error } = await cliente.functions.invoke("excluir-conta", { body: { senha } });
  return error ? { status: error.context.status as number, ...((await error.context.json()) as { mensagem?: string }) } : { status: 200 };
};
const arquivosDe = async (org: string) => {
  const listas = await Promise.all(["fotos", "vitrine"].map((b) => clienteAdmin().storage.from(b).list(org, { limit: 1000 })));
  return listas.map((l) => l.data!.length);
};
const linhasDe = async (org: string) => {
  const tabelas = ["animais", "lares", "solicitacoes", "movimentacoes", "notificacoes", "adocoes", "organizacoes_contato", "membros"];
  return Promise.all(tabelas.map(async (t) => (await clienteAdmin().from(t).select("*", { count: "exact", head: true }).eq("org_id", org)).count));
};
const usuarioDe = async (org: string) => (await clienteAdmin().from("membros").select("usuario_id").eq("org_id", org).single()).data!.usuario_id as string;

beforeEach(recriarDados);
afterAll(recriarDados);

describe("excluir conta", () => {
  test("should_remove_rows_files_and_login_when_password_is_right", async () => {
    const usuario = await usuarioDe("focinho");
    const resposta = await excluir(await clienteDaConta(EMAILS_SEED.focinho), SENHA_SEED);
    const [linhas, arquivos, conta] = [await linhasDe("focinho"), await arquivosDe("focinho"), (await clienteAdmin().auth.admin.getUserById(usuario)).data.user];
    expect({ resposta, linhas: linhas.every((n) => n === 0), arquivos, conta }).toEqual({ resposta: { status: 200 }, linhas: true, arquivos: [0, 0], conta: null });
  });

  test("should_keep_dora_rows_and_files_when_focinho_is_deleted", async () => {
    const antes = [await linhasDe("dora"), await arquivosDe("dora")];
    await excluir(await clienteDaConta(EMAILS_SEED.focinho), SENHA_SEED);
    expect([await linhasDe("dora"), await arquivosDe("dora")]).toEqual(antes);
  });

  test("should_change_nothing_when_password_is_wrong", async () => {
    const antes = [await linhasDe("focinho"), await arquivosDe("focinho")];
    const resposta = await excluir(await clienteDaConta(EMAILS_SEED.focinho), "senha-errada");
    expect([resposta, await linhasDe("focinho"), await arquivosDe("focinho")]).toEqual([{ status: 400, mensagem: MENSAGEM_SENHA_ERRADA }, ...antes]);
  });

  test("should_finish_when_previous_attempt_stopped_before_the_account", async () => {
    const usuario = await usuarioDe("focinho");
    const focinho = await clienteDaConta(EMAILS_SEED.focinho);
    await clienteAdmin().rpc("excluir_organizacao", { p_usuario: usuario });
    expect([await excluir(focinho, SENHA_SEED), (await clienteAdmin().auth.admin.getUserById(usuario)).data.user]).toEqual([{ status: 200 }, null]);
  });
});

describe("quem não pode excluir", () => {
  test("should_refuse_when_visitor_has_no_session", async () => {
    expect((await excluir(clienteVisitante(), SENHA_SEED)).status).toBe(401);
  });

  test.each(["visitor", "account"])("should_refuse_database_call_when_%s_targets_focinho", async (quem) => {
    const alvo = await usuarioDe("focinho");
    const cliente = quem === "visitor" ? clienteVisitante() : await clienteDaConta(EMAILS_SEED.dora);
    const { error } = await cliente.rpc("excluir_organizacao", { p_usuario: alvo });
    expect([error?.code, (await linhasDe("focinho"))[0]! > 0]).toEqual(["42501", true]);
  });
});
