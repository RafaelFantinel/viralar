// Prazo de guarda no servidor: a rotina que o pg_cron chama todo dia, rodada aqui na hora.
import { beforeEach, describe, expect, test } from "vitest";
import { DIAS_GUARDA_ENCERRADAS } from "@/domain/privacidade";
import { DIA } from "@/domain/rotulos";
import { criarRepositorioSupabase } from "@/infrastructure/supabase/repositorio-supabase";
import { memoria } from "../apoio";
import { clienteAdmin, clienteDaConta, clienteVisitante, consultarSql, EMAILS_SEED, executarSql, recriarDados } from "./ambiente";

const APAGAR = "select interno.apagar_encerradas()";
const encerradaHa = (dias: number) => new Date(Date.now() - dias * DIA).toISOString();

interface Pedido { id: string; org: "focinho" | "dora"; animal: string; dias: number | null }

const linha = ({ id, org, animal, dias }: Pedido) => ({
  id, org_id: org, animal_id: animal, nome: `Pessoa ${id}`, email: `${id}@email.example`, telefone: "(19) 91234-5678", perfil: {},
  etapa: dias === null ? "nova" : "encerrada", encerrada_em: dias === null ? null : encerradaHa(dias),
});

async function gravar(tabela: string, ...linhas: object[]) {
  const { error } = await clienteAdmin().from(tabela).insert(linhas);
  if (error) throw error;
}

const restantes = async (...ids: string[]) =>
  (await clienteAdmin().from("solicitacoes").select("id").in("id", ids).order("id")).data!.map((s) => s.id);

let animalDaDora: string;

beforeEach(async () => {
  await recriarDados();
  animalDaDora = (await clienteAdmin().from("animais").select("id").eq("org_id", "dora").limit(1).single()).data!.id;
});

describe("limpeza por prazo", () => {
  test("should_delete_only_expired_request_when_routine_runs", async () => {
    await gravar("solicitacoes",
      linha({ id: "vencida", org: "focinho", animal: "a21", dias: DIAS_GUARDA_ENCERRADAS + 1 }),
      linha({ id: "no-prazo", org: "focinho", animal: "a21", dias: DIAS_GUARDA_ENCERRADAS - 1 }),
      linha({ id: "com-adocao", org: "focinho", animal: "a21", dias: DIAS_GUARDA_ENCERRADAS + 1 }),
      linha({ id: "devolvida", org: "focinho", animal: "a21", dias: DIAS_GUARDA_ENCERRADAS + 1 }));
    const adocao = { org_id: "focinho", animal_id: "a21", adotante: "Pessoa", data: encerradaHa(200), devolvida_em: null };
    await gravar("adocoes", { ...adocao, solicitacao_id: "com-adocao" }, { ...adocao, solicitacao_id: "devolvida", devolvida_em: encerradaHa(190) });
    executarSql(APAGAR);
    expect(await restantes("vencida", "no-prazo", "com-adocao", "devolvida")).toEqual(["com-adocao", "devolvida", "no-prazo"]);
  });

  test("should_clean_each_organization_when_both_have_expired_requests", async () => {
    await gravar("solicitacoes",
      linha({ id: "f-vencida", org: "focinho", animal: "a21", dias: DIAS_GUARDA_ENCERRADAS + 1 }), linha({ id: "f-aberta", org: "focinho", animal: "a21", dias: null }),
      linha({ id: "d-vencida", org: "dora", animal: animalDaDora, dias: DIAS_GUARDA_ENCERRADAS + 1 }), linha({ id: "d-aberta", org: "dora", animal: animalDaDora, dias: null }));
    executarSql(APAGAR);
    const vistasPelaDora = (await (await clienteDaConta(EMAILS_SEED.dora)).from("solicitacoes").select("id, org_id")).data!;
    expect([await restantes("f-vencida", "f-aberta", "d-vencida", "d-aberta"), vistasPelaDora.some((s) => s.org_id !== "dora")]).toEqual([["d-aberta", "f-aberta"], false]);
  });

  test("should_read_neutral_history_when_cited_person_was_deleted", async () => {
    await gravar("solicitacoes", linha({ id: "citada", org: "focinho", animal: "a21", dias: DIAS_GUARDA_ENCERRADAS + 1 }));
    await gravar("movimentacoes", { id: "m-citada", org_id: "focinho", animal_id: "a21", tipo: "edicao", texto: "Conversa com {pessoa}", pessoa_id: "citada" });
    await gravar("notificacoes", { id: "n-citada", org_id: "focinho", tipo: "interesse", texto: "{pessoa} quer adotar Tonha", link: "/painel/interessados/citada", pessoa_id: "citada" });
    executarSql(APAGAR);
    const r = criarRepositorioSupabase({ cliente: await clienteDaConta(EMAILS_SEED.focinho), armazenamento: memoria(), enderecoDoSite: "http://localhost:3000" });
    const [movimentacoes, notificacoes] = await Promise.all([r.animais.minhasMovimentacoes(), r.rede.minhasNotificacoes()]);
    expect([movimentacoes.find((m) => m.id === "m-citada")!.texto, notificacoes.some((n) => n.id === "n-citada")]).toEqual(["Conversa com pessoa removida", false]);
  });
});

describe("agendamento e acesso", () => {
  test("should_run_every_day_when_database_is_migrated", () => {
    expect(consultarSql("select schedule, command, active from cron.job where jobname = 'apagar-encerradas'"))
      .toEqual([{ schedule: "0 6 * * *", command: APAGAR, active: true }]);
  });

  test("should_not_be_callable_when_request_comes_from_the_api", async () => {
    const respostas = await Promise.all([clienteVisitante(), await clienteDaConta(EMAILS_SEED.dora)].map((c) => c.rpc("apagar_encerradas")));
    expect(respostas.map((r) => r.error?.code)).toEqual(["PGRST202", "PGRST202"]);
  });

  test("should_deny_execution_when_role_is_visitor_or_account", () => {
    expect(consultarSql("select r, has_function_privilege(r, 'interno.apagar_encerradas()', 'execute') as pode from unnest(array['anon', 'authenticated']) r order by r"))
      .toEqual([{ r: "anon", pode: false }, { r: "authenticated", pode: false }]);
  });
});
