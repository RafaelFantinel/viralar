import { describe, expect, test } from "vitest";
import type { Fabrica } from "./fabrica";
import { ErroDeUso } from "@/application/erros";
import type { CamposAnimalNovo } from "@/application/portas";
import { interesse } from "../apoio";

export const bento: CamposAnimalNovo = {
  nome: "Bento", especie: "cao", sexo: "M", porte: "medio", idadeMeses: 12, raca: "SRD", fotos: [], energia: 2, criancas: null, caes: null, gatos: null,
  horasSozinho: 6, precisaQuintal: false, experiencia: 0, historia: "", castrado: false, vacinado: false, vermifugado: false, status: "disponivel", nivel: "vitrine",
};

export function contratoAnimaisELares(f: Fabrica) {
  describe("isolamento entre organizações", () => {
    test("should_reject_change_when_animal_belongs_to_another_org", async () => {
      await expect((await f.abrir("dora")).animais.mudarStatus("a21", "reservado")).rejects.toBeInstanceOf(ErroDeUso);
    });

    test("should_list_only_own_animals_when_org_is_logged", async () => {
      expect((await (await f.abrir("dora")).animais.meusAnimais()).every((a) => a.orgId === "dora")).toBe(true);
    });

    test("should_show_only_profile_when_animal_belongs_to_partner", async () => {
      const visto = await (await f.abrir("dora")).animais.animalNoPainel("a60");
      expect(visto?.tipo).toBe("parceiro");
    });

    test("should_not_find_private_animal_when_viewer_is_another_org", async () => {
      expect(await (await f.abrir("dora")).animais.animalNoPainel("a48")).toBeUndefined();
    });

    test("should_list_only_own_homes_when_org_is_logged", async () => {
      expect((await (await f.abrir("caio")).animais.meusLares()).every((l) => l.orgId === "caio")).toBe(true);
    });
  });

  describe("animais", () => {
    test("should_record_entry_movement_when_animal_is_created", async () => {
      const repositorio = await f.abrir("focinho");
      const id = await repositorio.animais.salvarAnimal(bento);
      const textos = (await repositorio.animais.minhasMovimentacoes()).filter((m) => m.animalId === id).map((m) => m.texto);
      expect(textos).toEqual(["Bento entrou no cadastro"]);
    });

    test("should_record_status_movement_when_status_changes", async () => {
      const repositorio = await f.abrir("focinho");
      await repositorio.animais.mudarStatus("a21", "tratamento");
      const ultima = (await repositorio.animais.minhasMovimentacoes()).at(-1);
      expect(ultima?.texto).toBe("Status mudou de Disponível para Em tratamento");
    });

    test("should_reject_manual_adoption_when_status_is_set_to_adopted", async () => {
      const repositorio = await f.abrir("focinho");
      // @ts-expect-error: a tela não oferece Adotado, mas o mock precisa recusar mesmo assim
      await expect(repositorio.animais.mudarStatus("a21", "adotado")).rejects.toThrow(/registro de adoção/);
    });

    test("should_remove_from_network_when_level_becomes_private", async () => {
      const repositorio = await f.abrir("focinho");
      await repositorio.animais.mudarNivel("a35", "privado");
      await f.entrarComo(repositorio, "dora");
      expect((await repositorio.rede.animaisDaRede()).some((a) => a.id === "a35")).toBe(false);
    });

    test("should_delete_requests_and_notifications_when_animal_is_deleted", async () => {
      const repositorio = await f.abrir("focinho");
      await repositorio.animais.excluirAnimal("a21");
      const [solicitacoes, notificacoes] = await Promise.all([repositorio.solicitacoes.minhasSolicitacoes(), repositorio.rede.minhasNotificacoes()]);
      expect([solicitacoes.some((s) => s.animalId === "a21"), notificacoes.some((n) => n.link === "/painel/interessados/s1")]).toEqual([false, false]);
    });

    test("should_keep_notifications_of_new_requests_when_other_animal_is_deleted", async () => {
      const repositorio = await f.abrir();
      await repositorio.vitrine.enviarInteresse("a35", interesse());
      await f.entrarComo(repositorio, "focinho");
      await repositorio.animais.excluirAnimal("a21");
      expect((await repositorio.rede.minhasNotificacoes()).some((n) => n.texto === "Ana quer adotar Canela")).toBe(true);
    });
  });

  describe("lares", () => {
    test("should_reject_foster_home_when_it_is_full", async () => {
      await expect((await f.abrir("focinho")).animais.moverParaLar("a21", "l1")).rejects.toThrow(/sem vaga/);
    });

    test("should_reject_foster_home_when_species_is_not_accepted", async () => {
      await expect((await f.abrir("focinho")).animais.moverParaLar("a21", "l3")).rejects.toThrow(/não recebe cães/);
    });

    test("should_reject_home_of_another_org_when_moving_animal", async () => {
      await expect((await f.abrir("focinho")).animais.moverParaLar("a21", "l7")).rejects.toThrow(/não existe no seu ambiente/);
    });

    test("should_record_home_movement_when_animal_moves", async () => {
      const repositorio = await f.abrir("focinho");
      await repositorio.animais.moverParaLar("a21", "l2");
      expect((await repositorio.animais.minhasMovimentacoes()).at(-1)?.texto).toBe("Foi para o lar de Rogério Lima");
    });
  });
}
