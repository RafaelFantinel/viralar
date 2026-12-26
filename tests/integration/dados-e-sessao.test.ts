import { describe, expect, test, vi } from "vitest";
import { ErroDeUso } from "@/application/erros";
import { CHAVE_ARMAZENAMENTO } from "@/infrastructure/mock/nucleo";
import { memoria, novoRepositorio } from "./apoio";

const camposOrg = { tipo: "ong" as const, nome: "Patas do Sul", responsavel: "Lia", cidade: "Itu", uf: "SP", telefone: "(11) 91234-5678", email: "patas@x.example", nivelPadrao: "vitrine" as const };

describe("dados iniciais e persistência", () => {
  test("should_show_35_animals_when_three_orgs_share_15_8_and_12", async () => {
    const vitrine = await (await novoRepositorio()).vitrine.vitrine();
    const contar = (orgId: string) => vitrine.filter((a) => a.orgId === orgId).length;
    expect([contar("focinho"), contar("dora"), contar("caio")]).toEqual([15, 8, 12]);
  });

  test("should_keep_change_when_repository_is_recreated_from_same_storage", async () => {
    const armazenamento = memoria();
    await (await novoRepositorio("focinho", armazenamento)).animais.mudarStatus("a21", "reservado");
    const recarregado = await novoRepositorio(undefined, armazenamento);
    expect((await recarregado.animais.meusAnimais()).find((a) => a.id === "a21")?.status).toBe("reservado");
  });

  test("should_recreate_initial_data_when_saved_state_is_unreadable", async () => {
    const armazenamento = memoria();
    armazenamento.mapa.set(CHAVE_ARMAZENAMENTO, "{quebrado");
    const aviso = vi.spyOn(console, "warn").mockImplementation(() => {});
    const repositorio = await novoRepositorio(undefined, armazenamento);
    expect((await repositorio.vitrine.vitrine()).length).toBe(35);
    aviso.mockRestore();
  });

  test("should_keep_previous_state_when_storage_is_full", async () => {
    const armazenamento = memoria();
    const repositorio = await novoRepositorio("focinho", armazenamento);
    armazenamento.cheia = true;
    const erro = vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(repositorio.animais.mudarStatus("a21", "reservado")).rejects.toThrow(/espaço/);
    expect((await repositorio.animais.meusAnimais()).find((a) => a.id === "a21")?.status).toBe("disponivel");
    erro.mockRestore();
  });
});

describe("sessão", () => {
  test("should_enter_org_when_email_differs_only_in_case", async () => {
    const repositorio = await novoRepositorio();
    await repositorio.sessao.entrarComEmail("DORA@protetora.example ");
    expect((await repositorio.sessao.orgAtual())?.id).toBe("dora");
  });

  test("should_reject_unknown_email_when_entering", async () => {
    await expect((await novoRepositorio()).sessao.entrarComEmail("ninguem@x.example")).rejects.toThrow(/Não foi possível entrar/);
  });

  test("should_reject_new_org_when_email_is_already_used", async () => {
    const repositorio = await novoRepositorio();
    await expect(repositorio.sessao.cadastrarOrganizacao({ ...camposOrg, email: "contato@focinholivre.example" })).rejects.toThrow(/Já existe/);
  });

  test("should_open_empty_environment_when_new_org_is_created", async () => {
    const repositorio = await novoRepositorio();
    await repositorio.sessao.cadastrarOrganizacao(camposOrg);
    const listas = await Promise.all([repositorio.animais.meusAnimais(), repositorio.animais.meusLares(), repositorio.solicitacoes.minhasSolicitacoes(), repositorio.solicitacoes.minhasAdocoes()]);
    expect(listas.map((l) => l.length)).toEqual([0, 0, 0, 0]);
  });

  test("should_reject_management_when_there_is_no_session", async () => {
    const repositorio = await novoRepositorio();
    await expect(repositorio.animais.meusAnimais()).rejects.toThrow("Entre na sua conta para continuar.");
  });

  test("should_return_initial_showcase_when_demo_is_restarted", async () => {
    const repositorio = await novoRepositorio("focinho");
    await repositorio.animais.excluirAnimal("a21");
    await repositorio.sessao.recomecar();
    expect([(await repositorio.vitrine.vitrine()).length, await repositorio.sessao.orgAtual()]).toEqual([35, null]);
  });

  test("should_keep_existing_levels_when_default_level_changes", async () => {
    const repositorio = await novoRepositorio("focinho");
    const org = (await repositorio.sessao.orgAtual())!;
    await repositorio.sessao.salvarOrganizacao({ nome: org.nome, responsavel: org.responsavel, cidade: org.cidade, telefone: org.telefone, sobre: org.sobre, nivelPadrao: "privado", canais: org.canais });
    expect((await repositorio.animais.meusAnimais()).find((a) => a.id === "a21")?.nivel).toBe("vitrine");
  });

  test("should_throw_usage_error_type_when_rule_is_broken", async () => {
    await expect((await novoRepositorio()).sessao.entrar("inexistente")).rejects.toBeInstanceOf(ErroDeUso);
  });
});
