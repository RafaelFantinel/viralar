import { describe, expect, test } from "vitest";
import type { Fabrica } from "./fabrica";
import { ErroDeUso } from "@/application/erros";
import { interesse } from "../apoio";

export function contratoInteresseEAdocao(f: Fabrica) {
  const adocaoDeHoje = () => ({ data: f.agora(), observacoes: "" });

  describe("interesse", () => {
    test("should_deliver_interest_only_to_owner_when_public_form_is_sent", async () => {
      const repositorio = await f.abrir();
      const id = await repositorio.vitrine.enviarInteresse("a40", interesse());
      await f.entrarComo(repositorio, "caio");
      expect((await repositorio.solicitacoes.minhasSolicitacoes()).some((s) => s.id === id)).toBe(true);
    });

    test("should_hide_interest_from_other_orgs_when_public_form_is_sent", async () => {
      const repositorio = await f.abrir();
      const id = await repositorio.vitrine.enviarInteresse("a40", interesse());
      const vistos = [];
      for (const org of ["focinho", "dora"]) {
        await f.entrarComo(repositorio, org);
        const [solicitacoes, notificacoes] = await Promise.all([repositorio.solicitacoes.minhasSolicitacoes(), repositorio.rede.minhasNotificacoes()]);
        vistos.push(solicitacoes.some((s) => s.id === id) || notificacoes.some((n) => n.link.endsWith(id)));
      }
      expect(vistos).toEqual([false, false]);
    });

    test("should_notify_owner_with_score_when_interest_is_sent", async () => {
      const repositorio = await f.abrir();
      await repositorio.vitrine.enviarInteresse("a40", interesse());
      await f.entrarComo(repositorio, "caio");
      const nova = (await repositorio.rede.minhasNotificacoes()).at(-1)!;
      expect([nova.texto, nova.detalhe.startsWith("Compatibilidade de ")]).toEqual(["Ana quer adotar Sol", true]);
    });

    test("should_reject_duplicate_interest_when_same_email_has_open_request", async () => {
      const repositorio = await f.abrir();
      await repositorio.vitrine.enviarInteresse("a40", interesse());
      await expect(repositorio.vitrine.enviarInteresse("a40", interesse("ANA@email.example "))).rejects.toThrow(/já enviou/);
    });

    test("should_reject_interest_when_animal_is_not_in_showcase", async () => {
      await expect((await f.abrir()).vitrine.enviarInteresse("a48", interesse())).rejects.toThrow(/não está mais disponível/);
    });

    test("should_hide_network_animal_when_public_asks_for_it", async () => {
      expect(await (await f.abrir()).vitrine.animalPublico("a60")).toBeUndefined();
    });
  });

  describe("solicitações e adoção", () => {
    test("should_list_only_own_requests_when_org_is_logged", async () => {
      expect((await (await f.abrir("dora")).solicitacoes.minhasSolicitacoes()).every((s) => s.orgId === "dora")).toBe(true);
    });

    test("should_reject_reading_requests_change_when_request_belongs_to_another_org", async () => {
      await expect((await f.abrir("dora")).solicitacoes.registrarAdocao("s1", adocaoDeHoje())).rejects.toBeInstanceOf(ErroDeUso);
    });

    test("should_remove_animal_from_showcase_when_adoption_is_registered", async () => {
      const repositorio = await f.abrir("focinho");
      await repositorio.solicitacoes.registrarAdocao("s4", adocaoDeHoje());
      expect((await repositorio.vitrine.vitrine()).some((a) => a.id === "a65")).toBe(false);
    });

    test("should_close_other_requests_when_adoption_is_registered", async () => {
      const repositorio = await f.abrir("focinho");
      const { encerradas } = await repositorio.solicitacoes.registrarAdocao("s4", adocaoDeHoje());
      const s5 = (await repositorio.solicitacoes.minhasSolicitacoes()).find((s) => s.id === "s5")!;
      expect([encerradas, s5.etapa, s5.motivo]).toEqual([1, "encerrada", "Animal adotado por outra pessoa"]);
    });

    test("should_reject_second_adoption_when_animal_is_already_adopted", async () => {
      const repositorio = await f.abrir("focinho");
      await repositorio.solicitacoes.registrarAdocao("s4", adocaoDeHoje());
      await expect(repositorio.solicitacoes.registrarAdocao("s5", adocaoDeHoje())).rejects.toThrow("Caramelo já foi adotado.");
    });

    test("should_keep_animal_available_when_request_is_closed", async () => {
      const repositorio = await f.abrir("focinho");
      await repositorio.solicitacoes.encerrar("s1", "Interessado desistiu");
      expect((await repositorio.vitrine.vitrine()).some((a) => a.id === "a21")).toBe(true);
    });

    test("should_reject_concluding_stage_when_moving_without_registration", async () => {
      const repositorio = await f.abrir("focinho");
      // @ts-expect-error: concluir exige registro ou encerramento
      await expect(repositorio.solicitacoes.moverSolicitacao("s1", "adotada")).rejects.toThrow(/Registre a adoção/);
    });

    test("should_reopen_closed_request_when_animal_is_not_adopted", async () => {
      const repositorio = await f.abrir("focinho");
      await repositorio.solicitacoes.encerrar("s1", "Interessado desistiu");
      await repositorio.solicitacoes.moverSolicitacao("s1", "analise");
      expect((await repositorio.solicitacoes.minhasSolicitacoes()).find((s) => s.id === "s1")?.etapa).toBe("analise");
    });

    test("should_return_animal_as_unavailable_when_adoption_is_returned", async () => {
      const repositorio = await f.abrir("focinho");
      await repositorio.solicitacoes.registrarDevolucao("ad1");
      const nina = (await repositorio.animais.meusAnimais()).find((a) => a.id === "a57")!;
      const ultima = (await repositorio.animais.minhasMovimentacoes()).at(-1)!;
      expect([nina.status, ultima.texto]).toEqual(["indisponivel", "Devolvido por Família Duarte"]);
    });
  });

  describe("rede e indicadores", () => {
    test("should_notify_owner_when_partner_offers_help", async () => {
      const repositorio = await f.abrir("caio");
      await repositorio.rede.oferecerAjuda("a60", "ofereceu lar temporário para", "Tenho vaga.");
      await f.entrarComo(repositorio, "focinho");
      expect((await repositorio.rede.minhasNotificacoes()).at(-1)?.texto).toBe("Caio Brandão ofereceu lar temporário para Tigre");
    });

    test("should_reject_help_when_animal_is_no_longer_shared", async () => {
      await expect((await f.abrir("caio")).rede.oferecerAjuda("a48", "perguntou sobre", "Ele ainda precisa de lar?")).rejects.toThrow(/não está mais compartilhado/);
    });

    test("should_hide_private_and_adopted_animals_when_listing_network", async () => {
      const ids = (await (await f.abrir("dora")).rede.animaisDaRede()).map((a) => a.id);
      expect([ids.includes("a60"), ids.includes("a48"), ids.includes("a57")]).toEqual([true, false, false]);
    });

    test("should_mark_all_as_read_when_org_reads_all", async () => {
      const repositorio = await f.abrir("focinho");
      await repositorio.rede.lerTodas();
      expect((await repositorio.rede.minhasNotificacoes()).every((n) => n.lida)).toBe(true);
    });

    test("should_count_adoption_in_network_total_when_registered_through_repository", async () => {
      const repositorio = await f.abrir("focinho");
      const antes = (await repositorio.rede.indicadores()).adocoesNoPeriodo;
      await repositorio.solicitacoes.registrarAdocao("s4", adocaoDeHoje());
      expect((await repositorio.rede.indicadores()).adocoesNoPeriodo).toBe(antes + 1);
    });
  });
}
