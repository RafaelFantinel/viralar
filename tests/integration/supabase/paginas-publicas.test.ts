// O que o servidor guarda para todos os visitantes, e quando manda renovar.
import { afterAll, beforeEach, describe, expect, test, vi } from "vitest";
import { criarRepositorioSupabase } from "@/infrastructure/supabase/repositorio-supabase";
import { ETIQUETA_VITRINE, lerAnimalPublico, lerVitrinePublica } from "@/infrastructure/supabase/vitrine-publica";
import { memoria } from "../apoio";
import { ambienteLocal, clienteDaConta, EMAILS_SEED, recriarDados, SENHA_SEED } from "./ambiente";

const cache = vi.hoisted(() => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));
vi.mock("next/cache", () => cache);

async function abrir(org: keyof typeof EMAILS_SEED, renovar = vi.fn(async () => {})) {
  const cliente = await clienteDaConta(EMAILS_SEED[org]);
  return { renovar, r: criarRepositorioSupabase({ cliente, armazenamento: memoria(), enderecoDoSite: "", aoMudarVitrine: renovar }) };
}

beforeEach(async () => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", ambienteLocal().API_URL);
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", ambienteLocal().PUBLISHABLE_KEY);
  cache.cacheTag.mockClear();
  await recriarDados();
});
afterAll(recriarDados);

describe("leitura guardada", () => {
  test("should_have_only_showcase_and_no_contact_when_read_on_server", async () => {
    const vitrine = await lerVitrinePublica();
    const texto = JSON.stringify(vitrine);
    expect([vitrine.animais.every((a) => a.status === "disponivel" && a.nivel === "vitrine" && !a.larId), /telefone|responsavel|@/.test(texto)]).toEqual([true, false]);
  });

  test.each(["a48", "a60", "nao-existe"])("should_not_read_%s_when_it_is_out_of_the_showcase", async (id) => {
    expect(await lerAnimalPublico(id)).toBeNull();
  });

  test("should_tag_both_reads_when_they_are_cached", async () => {
    await Promise.all([lerVitrinePublica(), lerAnimalPublico("a21")]);
    expect(cache.cacheTag.mock.calls).toEqual([[ETIQUETA_VITRINE], [ETIQUETA_VITRINE]]);
  });
});

describe("renovação", () => {
  test("should_renew_after_the_change_is_public_when_status_changes", async () => {
    const vistos: boolean[] = [];
    const { r } = await abrir("focinho", vi.fn(async () => { vistos.push((await lerVitrinePublica()).animais.some((a) => a.id === "a21")); }));
    await r.animais.mudarStatus("a21", "reservado");
    expect(vistos).toEqual([false]);
  });

  test("should_renew_when_public_data_of_the_org_changes_or_disappears", async () => {
    const { r, renovar } = await abrir("dora");
    const org = (await r.sessao.orgAtual())!;
    await r.sessao.salvarOrganizacao({ nome: "Dora", responsavel: org.responsavel, cidade: org.cidade, telefone: org.telefone, sobre: org.sobre, nivelPadrao: org.nivelPadrao, canais: org.canais });
    await r.sessao.excluirConta(SENHA_SEED);
    expect(renovar).toHaveBeenCalledTimes(2);
  });

  test("should_keep_the_change_when_renewal_fails", async () => {
    const registro = vi.spyOn(console, "error").mockImplementation(() => {});
    const { r } = await abrir("focinho", vi.fn(async () => { throw new Error("sem rede"); }));
    await r.animais.mudarStatus("a21", "reservado");
    registro.mockRestore();
    expect((await lerVitrinePublica()).animais.some((a) => a.id === "a21")).toBe(false);
  });

  test("should_not_renew_when_change_is_refused_or_private", async () => {
    const { r, renovar } = await abrir("dora");
    await expect(r.animais.mudarStatus("a21", "reservado")).rejects.toThrow();
    await r.animais.meusAnimais();
    expect(renovar).not.toHaveBeenCalled();
  });
});
