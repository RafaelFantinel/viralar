// O que só existe no modo real: senha conferida, confirmação de e-mail e respostas que não revelam quem tem conta.
import { createClient } from "@supabase/supabase-js";
import { beforeEach, describe, expect, test } from "vitest";
import { ErroEmailNaoConfirmado, MENSAGEM_NAO_ENTROU } from "@/application/erros";
import type { CamposOrganizacao, Repositorio } from "@/application/portas";
import { criarRepositorioSupabase } from "@/infrastructure/supabase/repositorio-supabase";
import { memoria } from "../apoio";
import { ambienteLocal, clienteAdmin, EMAILS_SEED, recriarDados, SENHA_SEED } from "./ambiente";

const camposOrg = (email: string): CamposOrganizacao & { senha: string } =>
  ({ tipo: "ong", nome: "Patas do Sul", responsavel: "Lia", cidade: "Pelotas", uf: "RS", telefone: "(53) 91234-5678", email, nivelPadrao: "vitrine", senha: "segredo-forte" });

function novoRepositorio(): Repositorio {
  const { API_URL, PUBLISHABLE_KEY } = ambienteLocal();
  const cliente = createClient(API_URL, PUBLISHABLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  return criarRepositorioSupabase({ cliente, armazenamento: memoria(), enderecoDoSite: "http://localhost:3000" });
}

const mensagemDe = (promessa: Promise<unknown>) => promessa.then(() => "aceitou", (e: Error) => e.message);
const contarOrgs = async () => (await clienteAdmin().from("organizacoes").select("*", { count: "exact", head: true })).count;

beforeEach(recriarDados);

describe("conta no modo real", () => {
  test("should_answer_the_same_when_password_is_wrong_or_email_is_unknown", async () => {
    const r = novoRepositorio();
    const respostas = await Promise.all([mensagemDe(r.sessao.entrarComEmail(EMAILS_SEED.dora, "senha-errada")), mensagemDe(r.sessao.entrarComEmail("ninguem@x.example", "senha-errada"))]);
    expect(respostas).toEqual([MENSAGEM_NAO_ENTROU, MENSAGEM_NAO_ENTROU]);
  });

  test("should_answer_like_new_signup_and_create_nothing_when_email_is_taken", async () => {
    const antes = await contarOrgs();
    const r = novoRepositorio();
    const [usado, novo] = [await r.sessao.cadastrarOrganizacao(camposOrg(EMAILS_SEED.dora)), await r.sessao.cadastrarOrganizacao(camposOrg(`patas-${crypto.randomUUID()}@teste.example`))];
    expect([usado, novo, await contarOrgs()]).toEqual([{ confirmarEmail: true }, { confirmarEmail: true }, antes]);
  });

  test("should_keep_existing_account_password_when_someone_signs_up_with_its_email", async () => {
    await novoRepositorio().sessao.cadastrarOrganizacao(camposOrg(EMAILS_SEED.dora));
    const r = novoRepositorio();
    await r.sessao.entrarComEmail(EMAILS_SEED.dora, SENHA_SEED);
    expect((await r.sessao.orgAtual())?.id).toBe("dora");
  });

  test("should_say_email_is_unconfirmed_when_password_is_right_before_confirming", async () => {
    const email = `patas-${crypto.randomUUID()}@teste.example`;
    const r = novoRepositorio();
    await r.sessao.cadastrarOrganizacao(camposOrg(email));
    await expect(r.sessao.entrarComEmail(email, "segredo-forte")).rejects.toBeInstanceOf(ErroEmailNaoConfirmado);
  });

  test("should_stop_accepting_old_password_when_password_is_redefined", async () => {
    const r = novoRepositorio();
    await r.sessao.entrarComEmail(EMAILS_SEED.caio, SENHA_SEED);
    await r.sessao.redefinirSenha("outra-senha-forte");
    expect(await mensagemDe(novoRepositorio().sessao.entrarComEmail(EMAILS_SEED.caio, SENHA_SEED))).toBe(MENSAGEM_NAO_ENTROU);
  });

  test("should_refuse_demo_only_actions_when_mode_is_real", async () => {
    const r = novoRepositorio();
    const [entrar, recomecar] = await Promise.all([mensagemDe(r.sessao.entrar("dora")), mensagemDe(r.sessao.recomecar())]);
    expect({ modo: r.sessao.modo, contas: await r.sessao.contasDemo(), entrar, recomecar })
      .toEqual({ modo: "real", contas: [], entrar: "Disponível só na demonstração.", recomecar: "Disponível só na demonstração." });
  });

  test("should_answer_neutrally_when_recovery_is_asked_for_any_email", async () => {
    const r = novoRepositorio();
    const respostas = await Promise.all([mensagemDe(r.sessao.recuperarSenha(EMAILS_SEED.focinho)), mensagemDe(r.sessao.recuperarSenha("ninguem@x.example"))]);
    expect(respostas).toEqual(["aceitou", "aceitou"]);
  });
});
