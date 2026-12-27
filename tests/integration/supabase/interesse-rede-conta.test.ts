// Interesse de visitante, ajuda na rede, notificações e organização criada na confirmação do e-mail.
import type { SupabaseClient } from "@supabase/supabase-js";
import { beforeEach, describe, expect, test } from "vitest";
import { clienteAdmin, clienteDaConta, clienteVisitante, EMAILS_SEED, recriarDados, SENHA_SEED } from "./ambiente";

const perfil = { especie: "cao", porte: "", moradia: "casa", horasSozinho: 4, criancas: false, caes: false, gatos: false, energia: 2, experiencia: 1, cidade: "Campinas" };
const campos = (email = "ana@email.example") => ({ nome: "Ana Souza", email, telefone: "(19) 91234-5678", mensagem: "", perfil, outros_animais: false });
const pedido = (animal: string, email?: string) => ({ p_animal_id: animal, campos: campos(email), p_versao_privacidade: "2026-12-26", p_nota: 80 });
/** Pela Edge Function, como o app faz. Na pilha local a Cloudflare aceita qualquer token. */
async function enviar(animal: string, email?: string, verificacao = "token-de-teste") {
  const { data, error } = await clienteVisitante().functions.invoke("enviar-interesse", { body: { verificacao, animalId: animal, campos: campos(email), versao: "2026-12-26", nota: 80 } });
  return { id: data?.id as string | undefined, mensagem: error ? ((await error.context.json()) as { mensagem?: string }).mensagem : undefined };
}
const quantasDe = async (animal: string) => (await clienteAdmin().from("solicitacoes").select("*", { count: "exact", head: true }).eq("animal_id", animal)).count;
const notificacoesDe = async (org: string) => (await clienteAdmin().from("notificacoes").select("org_id, texto, link").eq("org_id", org)).data!;

let dora: SupabaseClient;
let caio: SupabaseClient;

beforeEach(async () => {
  await recriarDados();
  [dora, caio] = await Promise.all([clienteDaConta(EMAILS_SEED.dora), clienteDaConta(EMAILS_SEED.caio)]);
});

describe("interesse de visitante", () => {
  test("should_reach_only_the_owner_when_visitor_sends_interest_for_tonha", async () => {
    const { id } = await enviar("a21");
    const donos = (await clienteAdmin().from("notificacoes").select("org_id").eq("link", `/painel/interessados/${id}`)).data!.map((n) => n.org_id);
    const deDora = (await dora.from("solicitacoes").select("id").eq("id", id)).data!;
    expect([donos, deDora]).toEqual([["focinho"], []]);
  });

  test("should_not_let_visitor_read_back_when_interest_is_sent", async () => {
    const { id } = await enviar("a21");
    const { data, error } = await clienteVisitante().from("solicitacoes").select("*").eq("id", id);
    expect([data?.length ?? 0, error?.code]).toEqual([0, "42501"]);
  });

  test("should_refuse_and_create_nothing_when_animal_is_tigre_of_network", async () => {
    const { mensagem } = await enviar("a60");
    expect([mensagem, await quantasDe("a60")]).toEqual(["Este animal não está mais disponível para adoção.", 0]);
  });

  test("should_refuse_repeated_interest_when_same_email_has_open_request", async () => {
    await enviar("a21");
    const { mensagem } = await enviar("a21", " ANA@email.example ");
    expect(mensagem).toMatch(/^Você já enviou interesse por Tonha/);
  });
});

describe("proteção contra robôs", () => {
  test("should_refuse_and_create_nothing_when_check_is_empty", async () => {
    const antes = await quantasDe("a21");
    const { mensagem } = await enviar("a21", "robo@email.example", "");
    expect([mensagem, await quantasDe("a21")]).toEqual(["Não conseguimos confirmar que você é uma pessoa. Tente de novo.", antes]);
  });

  test.each(["visitor", "account"])("should_refuse_direct_call_when_%s_skips_the_check", async (quem) => {
    const antes = await quantasDe("a21");
    const { error } = await (quem === "visitor" ? clienteVisitante() : dora).rpc("enviar_interesse", pedido("a21", "robo@email.example"));
    expect([error?.code, await quantasDe("a21")]).toEqual(["42501", antes]);
  });
});

describe("rede e notificações", () => {
  test("should_notify_only_owner_when_caio_offers_help_for_tigre", async () => {
    await caio.rpc("oferecer_ajuda", { p_animal_id: "a60", p_tipo: "ofereceu lar temporário para", p_mensagem: "Tenho vaga." });
    const textos = (await notificacoesDe("focinho")).map((n) => n.texto);
    expect([textos.includes("Caio Brandão ofereceu lar temporário para Tigre"), (await notificacoesDe("dora")).some((n) => n.texto.includes("Tigre"))]).toEqual([true, false]);
  });

  test("should_refuse_help_when_animal_is_private", async () => {
    const { error } = await caio.rpc("oferecer_ajuda", { p_animal_id: "a48", p_tipo: "perguntou sobre", p_mensagem: "Ainda precisa de lar?" });
    expect(error?.message).toBe("Este animal não está mais compartilhado com a rede.");
  });

  test("should_refuse_when_dora_marks_focinho_notification_as_read", async () => {
    const [alvo] = (await clienteAdmin().from("notificacoes").select("id").eq("org_id", "focinho").eq("lida", false)).data!;
    const { error } = await dora.rpc("ler_notificacao", { p_id: alvo.id });
    const lida = (await clienteAdmin().from("notificacoes").select("lida").eq("id", alvo.id).single()).data!.lida;
    expect([error?.message, lida]).toEqual(["Este registro não existe no seu ambiente.", false]);
  });

  test("should_mark_only_own_notifications_when_dora_reads_all", async () => {
    await dora.rpc("ler_todas");
    const naoLidasDeFocinho = (await clienteAdmin().from("notificacoes").select("id").eq("org_id", "focinho").eq("lida", false)).data!;
    expect(naoLidasDeFocinho.length).toBeGreaterThan(0);
  });
});

describe("organização criada na confirmação", () => {
  const cadastro = { tipo: "ong", nome: "Patas do Sul", responsavel: "Lia", cidade: "Pelotas", uf: "rs", telefone: "(53) 91234-5678", nivel_padrao: "vitrine" };
  const nomesPublicos = async () => ((await clienteVisitante().rpc("organizacoes_publicas")).data as { nome: string }[]).map((o) => o.nome);

  async function cadastrar() {
    const email = `patas-${crypto.randomUUID()}@teste.example`;
    const { data, error } = await clienteVisitante().auth.signUp({ email, password: SENHA_SEED, options: { data: cadastro } });
    if (error) throw error;
    return { email, id: data.user!.id };
  }

  test("should_not_list_organization_when_email_is_not_confirmed", async () => {
    await cadastrar();
    expect(await nomesPublicos()).not.toContain("Patas do Sul");
  });

  test("should_open_empty_environment_when_email_is_confirmed", async () => {
    const { email, id } = await cadastrar();
    await clienteAdmin().auth.admin.updateUserById(id, { email_confirm: true });
    const conta = await clienteDaConta(email);
    const [org, animais, lares] = await Promise.all([conta.from("organizacoes").select("nome, uf").single(), conta.from("animais").select("id"), conta.from("lares").select("id")]);
    expect([org.data, animais.data, lares.data]).toEqual([{ nome: "Patas do Sul", uf: "RS" }, [], []]);
  });
});
