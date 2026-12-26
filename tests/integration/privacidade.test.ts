import { describe, expect, test } from "vitest";
import { DIAS_GUARDA_ENCERRADAS, VERSAO_PRIVACIDADE } from "@/domain/privacidade";
import { DIA } from "@/domain/rotulos";
import type { DadosDaRede } from "@/domain/tipos";
import { criarDadosIniciais } from "@/infrastructure/mock/dados-iniciais";
import { CHAVE_ARMAZENAMENTO } from "@/infrastructure/mock/nucleo";
import { criarRepositorioMock } from "@/infrastructure/mock/repositorio-mock";
import { AGORA, interesse, memoria, novoRepositorio } from "./apoio";

const CONTATOS = ["contato@focinholivre.example", "(19) 90000-0101", "Marina Prado"];
const adocaoDeHoje = { data: AGORA, observacoes: "" };
const citaContato = (dados: unknown) => CONTATOS.some((c) => JSON.stringify(dados).includes(c));

describe("dados públicos e da rede", () => {
  test("should_hide_org_contacts_when_public_reads_showcase", async () => {
    const r = await novoRepositorio();
    expect(citaContato([await r.vitrine.organizacoes(), await r.sessao.contasDemo()])).toBe(false);
  });

  test("should_hide_org_contacts_when_partner_reads_network", async () => {
    const r = await novoRepositorio("dora");
    expect(citaContato([await r.rede.indicadores(), await r.animais.animalNoPainel("a60"), await r.vitrine.organizacoes()])).toBe(false);
  });

  test("should_keep_own_contacts_when_org_reads_itself", async () => {
    expect(citaContato(await (await novoRepositorio("focinho")).sessao.orgAtual())).toBe(true);
  });

  test("should_hide_foster_home_when_viewer_does_not_own_animal", async () => {
    const r = await novoRepositorio("dora");
    const vistos = [...(await r.vitrine.vitrine()), ...(await r.rede.animaisDaRede()), (await r.animais.animalNoPainel("a06"))!.animal, (await r.vitrine.animalPublico("a06"))!];
    expect(vistos.every((a) => a.larId === null)).toBe(true);
  });
});

describe("aceite", () => {
  test("should_store_notice_version_and_choice_when_interest_is_sent", async () => {
    const r = await novoRepositorio();
    const id = await r.vitrine.enviarInteresse("a21", { ...interesse(), outrosAnimais: true });
    await r.sessao.entrar("focinho");
    const { privacidade, outrosAnimais } = (await r.solicitacoes.minhasSolicitacoes()).find((s) => s.id === id)!;
    expect({ privacidade, outrosAnimais }).toEqual({ privacidade: { versao: VERSAO_PRIVACIDADE, em: AGORA }, outrosAnimais: true });
  });

  test("should_reject_interest_when_notice_was_not_accepted", async () => {
    const semAceite = { ...interesse(), aceite: false as unknown as true };
    await expect((await novoRepositorio()).vitrine.enviarInteresse("a21", semAceite)).rejects.toThrow("Marque para continuar.");
  });

  test("should_stop_considering_other_animals_when_person_withdraws", async () => {
    const r = await novoRepositorio("focinho");
    await r.solicitacoes.retirarOutrosAnimais("s1");
    expect((await r.solicitacoes.minhasSolicitacoes()).find((s) => s.id === "s1")!.outrosAnimais).toBe(false);
  });

  test("should_reject_withdrawal_when_request_belongs_to_another_org", async () => {
    await expect((await novoRepositorio("dora")).solicitacoes.retirarOutrosAnimais("s1")).rejects.toThrow(/não existe no seu ambiente/);
  });
});

describe("exclusão de pessoas", () => {
  test("should_leave_no_trace_when_request_is_deleted", async () => {
    const armazenamento = memoria();
    const r = await novoRepositorio(undefined, armazenamento);
    const id = await r.vitrine.enviarInteresse("a21", { ...interesse("zuleica@email.example"), nome: "Zuleica Prates" });
    await r.sessao.entrar("focinho");
    await r.solicitacoes.excluirSolicitacao(id);
    expect(armazenamento.getItem(CHAVE_ARMAZENAMENTO)).not.toMatch(/zuleica/i);
  });

  test("should_remove_name_from_history_when_returned_adopter_is_deleted", async () => {
    const armazenamento = memoria();
    const r = await novoRepositorio("focinho", armazenamento);
    await r.solicitacoes.registrarDevolucao("ad1");
    await r.solicitacoes.excluirSolicitacao("s9");
    expect(armazenamento.getItem(CHAVE_ARMAZENAMENTO)).not.toContain("Família Duarte");
    expect((await r.animais.minhasMovimentacoes()).at(-1)!.texto).toBe("Devolvido por pessoa removida");
  });

  test("should_reject_deletion_when_adoption_is_in_force", async () => {
    await expect((await novoRepositorio("focinho")).solicitacoes.excluirSolicitacao("s9")).rejects.toThrow(/adoção em vigor/);
  });

  test("should_reject_deletion_when_request_belongs_to_another_org", async () => {
    await expect((await novoRepositorio("dora")).solicitacoes.excluirSolicitacao("s1")).rejects.toThrow(/não existe no seu ambiente/);
  });

  test("should_return_animals_and_remove_name_when_home_is_deleted", async () => {
    const armazenamento = memoria();
    const r = await novoRepositorio("focinho", armazenamento);
    await r.animais.excluirLar("l1");
    expect((await r.animais.meusAnimais()).some((a) => a.larId === "l1")).toBe(false);
    expect(armazenamento.getItem(CHAVE_ARMAZENAMENTO)).not.toContain("Helena Sato");
  });

  test("should_reject_home_deletion_when_home_belongs_to_another_org", async () => {
    await expect((await novoRepositorio("dora")).animais.excluirLar("l1")).rejects.toThrow(/não existe no seu ambiente/);
  });

  test("should_show_name_in_history_when_adoption_is_registered", async () => {
    const r = await novoRepositorio("focinho");
    await r.solicitacoes.registrarAdocao("s4", adocaoDeHoje);
    expect((await r.animais.minhasMovimentacoes()).at(-1)!.texto).toBe("Adoção registrada para Igor Bastos");
  });
});

describe("dados já salvos no navegador", () => {
  function abrirSalvo(mudar: (dados: DadosDaRede) => void) {
    const armazenamento = memoria();
    const dados = criarDadosIniciais(AGORA);
    dados.sessao = "focinho";
    mudar(dados);
    armazenamento.setItem(CHAVE_ARMAZENAMENTO, JSON.stringify(dados));
    return { armazenamento, r: criarRepositorioMock(armazenamento, () => AGORA) };
  }

  test("should_erase_expired_request_from_storage_when_app_opens", async () => {
    const { armazenamento } = abrirSalvo((d) => { d.solicitacoes.find((s) => s.id === "s10")!.encerradaEm = AGORA - (DIAS_GUARDA_ENCERRADAS + 1) * DIA; });
    expect(armazenamento.getItem(CHAVE_ARMAZENAMENTO)).not.toContain("Otávio Pires");
  });

  test("should_convert_old_texts_and_fields_when_saved_before_this_version", async () => {
    const { armazenamento, r } = abrirSalvo((d) => {
      d.solicitacoes.forEach((s) => { for (const campo of ["outrosAnimais", "privacidade", "encerradaEm"]) Reflect.deleteProperty(s, campo); });
      d.movimentacoes.push({ id: "mx", orgId: "focinho", animalId: "a57", tipo: "devolucao", texto: "Devolvido por Família Duarte", data: AGORA });
      d.notificacoes = [{ id: "nx", orgId: "focinho", tipo: "interesse", texto: "Renata Campos quer adotar Tonha", detalhe: "", link: "/painel/interessados/s1", data: AGORA, lida: false }];
    });
    const salvo = JSON.parse(armazenamento.getItem(CHAVE_ARMAZENAMENTO)!) as DadosDaRede;
    expect([salvo.movimentacoes.at(-1)!.texto, salvo.notificacoes[0].texto]).toEqual(["Devolvido por {pessoa}", "{pessoa} quer adotar Tonha"]);
    expect((await r.rede.minhasNotificacoes())[0].texto).toBe("Renata Campos quer adotar Tonha");
    expect((await r.solicitacoes.minhasSolicitacoes()).every((s) => !s.outrosAnimais && s.privacidade === null)).toBe(true);
  });
});
