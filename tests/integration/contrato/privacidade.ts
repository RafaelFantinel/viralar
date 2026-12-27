import { describe, expect, test } from "vitest";
import { VERSAO_PRIVACIDADE } from "@/domain/privacidade";
import { interesse } from "../apoio";
import type { Fabrica } from "./fabrica";

const CONTATOS = ["contato@focinholivre.example", "(19) 90000-0101", "Marina Prado"];
const citaContato = (dados: unknown) => CONTATOS.some((c) => JSON.stringify(dados).includes(c));
/** O servidor carimba a hora; basta estar perto da hora de quem chamou. */
const TOLERANCIA_RELOGIO = 60_000;

export function contratoPrivacidade(f: Fabrica) {
  const adocaoDeHoje = () => ({ data: f.agora(), observacoes: "" });

  describe("dados públicos e da rede", () => {
    test("should_hide_org_contacts_when_public_reads_showcase", async () => {
      const r = await f.abrir();
      expect(citaContato([await r.vitrine.organizacoes(), await r.vitrine.vitrine()])).toBe(false);
    });

    test("should_hide_org_contacts_when_partner_reads_network", async () => {
      const r = await f.abrir("dora");
      expect(citaContato([await r.rede.indicadores(), await r.animais.animalNoPainel("a60"), await r.vitrine.organizacoes()])).toBe(false);
    });

    test("should_keep_own_contacts_when_org_reads_itself", async () => {
      expect(citaContato(await (await f.abrir("focinho")).sessao.orgAtual())).toBe(true);
    });

    test("should_hide_foster_home_when_viewer_does_not_own_animal", async () => {
      const r = await f.abrir("dora");
      const vistos = [...(await r.vitrine.vitrine()), ...(await r.rede.animaisDaRede()), (await r.animais.animalNoPainel("a06"))!.animal, (await r.vitrine.animalPublico("a06"))!];
      expect(vistos.every((a) => a.larId === null)).toBe(true);
    });
  });

  describe("apagar do navegador", () => {
    test("should_keep_organization_data_when_visitor_forgets_browser", async () => {
      const r = await f.abrir();
      const id = await r.vitrine.enviarInteresse("a21", interesse());
      await r.vitrine.alternarFavorito("a21");
      await r.vitrine.esquecerNavegador();
      const favoritos = await r.vitrine.favoritos();
      await f.entrarComo(r, "focinho");
      const pedidoContinua = (await r.solicitacoes.minhasSolicitacoes()).some((s) => s.id === id);
      expect({ favoritos, pedidoContinua }).toEqual({ favoritos: [], pedidoContinua: true });
    });
  });

  describe("aceite", () => {
    test("should_store_notice_version_and_choice_when_interest_is_sent", async () => {
      const r = await f.abrir();
      const id = await r.vitrine.enviarInteresse("a21", { ...interesse(), outrosAnimais: true });
      await f.entrarComo(r, "focinho");
      const { privacidade, outrosAnimais } = (await r.solicitacoes.minhasSolicitacoes()).find((s) => s.id === id)!;
      expect({ versao: privacidade?.versao, perto: Math.abs(privacidade!.em - f.agora()) < TOLERANCIA_RELOGIO, outrosAnimais })
        .toEqual({ versao: VERSAO_PRIVACIDADE, perto: true, outrosAnimais: true });
    });

    test("should_reject_interest_when_notice_was_not_accepted", async () => {
      const semAceite = { ...interesse(), aceite: false as unknown as true };
      await expect((await f.abrir()).vitrine.enviarInteresse("a21", semAceite)).rejects.toThrow("Marque para continuar.");
    });

    test("should_reject_interest_when_robot_check_is_missing", async () => {
      await expect((await f.abrir()).vitrine.enviarInteresse("a21", { ...interesse(), verificacao: "" })).rejects.toThrow("Conclua a verificação para enviar.");
    });

    test("should_stop_considering_other_animals_when_person_withdraws", async () => {
      const r = await f.abrir("focinho");
      await r.solicitacoes.retirarOutrosAnimais("s1");
      expect((await r.solicitacoes.minhasSolicitacoes()).find((s) => s.id === "s1")!.outrosAnimais).toBe(false);
    });

    test("should_reject_withdrawal_when_request_belongs_to_another_org", async () => {
      await expect((await f.abrir("dora")).solicitacoes.retirarOutrosAnimais("s1")).rejects.toThrow(/não existe no seu ambiente/);
    });
  });

  describe("exclusão de pessoas", () => {
    test("should_remove_request_when_it_is_deleted", async () => {
      const r = await f.abrir();
      const id = await r.vitrine.enviarInteresse("a21", { ...interesse("zuleica@email.example"), nome: "Zuleica Prates" });
      await f.entrarComo(r, "focinho");
      await r.solicitacoes.excluirSolicitacao(id);
      const [solicitacoes, notificacoes] = await Promise.all([r.solicitacoes.minhasSolicitacoes(), r.rede.minhasNotificacoes()]);
      expect(citaNome([solicitacoes, notificacoes], /zuleica/i)).toBe(false);
    });

    test("should_show_removed_person_in_history_when_returned_adopter_is_deleted", async () => {
      const r = await f.abrir("focinho");
      await r.solicitacoes.registrarDevolucao("ad1");
      await r.solicitacoes.excluirSolicitacao("s9");
      const [movimentacoes, adocoes] = await Promise.all([r.animais.minhasMovimentacoes(), r.solicitacoes.minhasAdocoes()]);
      expect([movimentacoes.at(-1)!.texto, citaNome([movimentacoes, adocoes], /Família Duarte/)]).toEqual(["Devolvido por pessoa removida", false]);
    });

    test("should_reject_deletion_when_adoption_is_in_force", async () => {
      await expect((await f.abrir("focinho")).solicitacoes.excluirSolicitacao("s9")).rejects.toThrow(/adoção em vigor/);
    });

    test("should_reject_deletion_when_request_belongs_to_another_org", async () => {
      await expect((await f.abrir("dora")).solicitacoes.excluirSolicitacao("s1")).rejects.toThrow(/não existe no seu ambiente/);
    });

    test("should_return_animals_and_remove_name_when_home_is_deleted", async () => {
      const r = await f.abrir("focinho");
      await r.animais.excluirLar("l1");
      const [animais, movimentacoes] = await Promise.all([r.animais.meusAnimais(), r.animais.minhasMovimentacoes()]);
      expect([animais.some((a) => a.larId === "l1"), citaNome(movimentacoes, /Helena Sato/)]).toEqual([false, false]);
    });

    test("should_reject_home_deletion_when_home_belongs_to_another_org", async () => {
      await expect((await f.abrir("dora")).animais.excluirLar("l1")).rejects.toThrow(/não existe no seu ambiente/);
    });

    test("should_show_name_in_history_when_adoption_is_registered", async () => {
      const r = await f.abrir("focinho");
      await r.solicitacoes.registrarAdocao("s4", adocaoDeHoje());
      expect((await r.animais.minhasMovimentacoes()).at(-1)!.texto).toBe("Adoção registrada para Igor Bastos");
    });
  });
}

const citaNome = (dados: unknown, nome: RegExp) => nome.test(JSON.stringify(dados));
