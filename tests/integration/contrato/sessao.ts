import { describe, expect, test } from "vitest";
import { ErroDeUso } from "@/application/erros";
import type { Fabrica } from "./fabrica";

export function contratoSessao(f: Fabrica) {
  describe("sessão", () => {
    test("should_enter_org_when_email_differs_only_in_case", async () => {
      const repositorio = await f.abrir();
      await repositorio.sessao.entrarComEmail("DORA@protetora.example ", f.senha);
      expect((await repositorio.sessao.orgAtual())?.id).toBe("dora");
    });

    test("should_reject_unknown_email_when_entering", async () => {
      await expect((await f.abrir()).sessao.entrarComEmail("ninguem@x.example", f.senha)).rejects.toThrow(/Não foi possível entrar/);
    });

    test("should_reject_management_when_there_is_no_session", async () => {
      const repositorio = await f.abrir();
      await expect(repositorio.animais.meusAnimais()).rejects.toThrow("Entre na sua conta para continuar.");
    });

    test("should_end_session_when_org_leaves", async () => {
      const repositorio = await f.abrir("dora");
      await repositorio.sessao.sair();
      expect(await repositorio.sessao.orgAtual()).toBeNull();
    });

    test("should_keep_existing_levels_when_default_level_changes", async () => {
      const repositorio = await f.abrir("focinho");
      const org = (await repositorio.sessao.orgAtual())!;
      await repositorio.sessao.salvarOrganizacao({ nome: org.nome, responsavel: org.responsavel, cidade: org.cidade, telefone: org.telefone, sobre: org.sobre, nivelPadrao: "privado", canais: org.canais });
      expect((await repositorio.animais.meusAnimais()).find((a) => a.id === "a21")?.nivel).toBe("vitrine");
    });

    test("should_throw_usage_error_type_when_rule_is_broken", async () => {
      await expect((await f.abrir("dora")).animais.mudarStatus("a21", "reservado")).rejects.toBeInstanceOf(ErroDeUso);
    });
  });
}
