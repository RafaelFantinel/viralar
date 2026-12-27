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

    test("should_leave_nothing_public_when_org_deletes_account", async () => {
      const r = await f.abrir("focinho");
      await r.sessao.excluirConta(f.senha);
      const [org, vitrine, organizacoes] = await Promise.all([r.sessao.orgAtual(), r.vitrine.vitrine(), r.vitrine.organizacoes()]);
      expect([org, vitrine.some((a) => a.orgId === "focinho"), organizacoes.map((o) => o.id).sort()]).toEqual([null, false, ["caio", "dora"]]);
    });

    test("should_keep_other_org_untouched_when_partner_deletes_account", async () => {
      const r = await f.abrir("dora");
      const ler = async () => JSON.stringify([
        (await r.animais.meusAnimais()).map((a) => a.id), await r.animais.meusLares(), await r.solicitacoes.minhasSolicitacoes(), await r.solicitacoes.minhasAdocoes(),
      ]);
      const antes = await ler();
      await f.entrarComo(r, "focinho");
      await r.sessao.excluirConta(f.senha);
      await f.entrarComo(r, "dora");
      expect(await ler()).toBe(antes);
    });

    test("should_remove_notices_that_name_the_org_when_it_deletes_account", async () => {
      const r = await f.abrir("caio");
      const deDora = (await r.rede.animaisDaRede()).find((a) => a.orgId === "dora")!;
      await r.rede.oferecerAjuda(deDora.id, "ofereceu lar temporário para", "Tenho vaga.");
      await r.sessao.excluirConta(f.senha);
      await f.entrarComo(r, "dora");
      const [notificacoes, daRede, indicadores] = await Promise.all([r.rede.minhasNotificacoes(), r.rede.animaisDaRede(), r.rede.indicadores()]);
      expect(JSON.stringify([notificacoes, daRede, indicadores])).not.toMatch(/Caio Brandão|"caio"/);
    });

    test("should_ask_for_password_when_deletion_has_none", async () => {
      await expect((await f.abrir("dora")).sessao.excluirConta("")).rejects.toThrow("Informe sua senha.");
    });

    test("should_throw_usage_error_type_when_rule_is_broken", async () => {
      await expect((await f.abrir("dora")).animais.mudarStatus("a21", "reservado")).rejects.toBeInstanceOf(ErroDeUso);
    });
  });
}
