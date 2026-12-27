// Fotos no Storage: o que cada pessoa consegue pela API direta e o que o adaptador deixa guardado.
import type { SupabaseClient } from "@supabase/supabase-js";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import type { Repositorio } from "@/application/portas";
import { conferirFotos, MENSAGEM_FOTOS_NAO_ENVIADAS } from "@/infrastructure/supabase/fotos";
import { criarRepositorioSupabase } from "@/infrastructure/supabase/repositorio-supabase";
import { caminhoNoStorage } from "../../../scripts/fotos-do-seed";
import { imagem } from "../../apoio/imagens";
import { memoria } from "../apoio";
import { bento } from "../contrato/animais-e-lares";
import { clienteAdmin, clienteDaConta, clienteVisitante, EMAILS_SEED, recriarDados } from "./ambiente";

const TONHA = caminhoNoStorage("focinho", "/animais/21.jpg");
const arquivo = () => new Blob(["foto"], { type: "image/jpeg" });
const caminhoNovo = (org: string) => `${org}/${crypto.randomUUID()}.jpg`;
const fotosDe = async (id: string): Promise<string[]> => (await clienteAdmin().from("animais").select("fotos").eq("id", id).single()).data!.fotos;
const existe = async (bucket: string, caminho: string) => (await clienteAdmin().storage.from(bucket).exists(caminho)).data;
const abrePublico = async (caminho: string) => (await fetch(`${clienteVisitante().storage.from("vitrine").getPublicUrl(caminho).data.publicUrl}?${crypto.randomUUID()}`)).ok;
const quantosNaPasta = async (bucket: string, org: string) => (await clienteAdmin().storage.from(bucket).list(org, { limit: 1000 })).data!.length;

const repositorioDe = (cliente: SupabaseClient): Repositorio => criarRepositorioSupabase({ cliente, armazenamento: memoria(), enderecoDoSite: "http://localhost:3000" });

let dora: SupabaseClient;
let clienteFocinho: SupabaseClient;
let focinho: Repositorio;

beforeEach(async () => {
  await recriarDados();
  [dora, clienteFocinho] = await Promise.all([clienteDaConta(EMAILS_SEED.dora), clienteDaConta(EMAILS_SEED.focinho)]);
  focinho = repositorioDe(clienteFocinho);
});

afterEach(() => { vi.restoreAllMocks(); });

describe("isolamento pela API direta", () => {
  test("should_refuse_upload_when_dora_writes_to_folder_of_focinho", async () => {
    const caminho = caminhoNovo("focinho");
    const { error } = await dora.storage.from("fotos").upload(caminho, arquivo());
    expect([error === null, await existe("fotos", caminho)]).toEqual([false, false]);
  });

  test("should_refuse_upload_when_visitor_has_no_account", async () => {
    const { error } = await clienteVisitante().storage.from("fotos").upload(caminhoNovo("focinho"), arquivo());
    expect(error).not.toBeNull();
  });

  test.each(["fotos", "vitrine"])("should_keep_file_in_%s_when_dora_deletes_photo_of_focinho", async (bucket) => {
    await dora.storage.from(bucket).remove([TONHA]);
    expect(await existe(bucket, TONHA)).toBe(true);
  });

  test("should_refuse_private_photo_of_partner_when_dora_downloads_it", async () => {
    const [zeca] = await fotosDe("a48");
    const { data } = await dora.storage.from("fotos").download(zeca);
    expect(data).toBeNull();
  });

  test("should_allow_network_photo_of_partner_when_dora_downloads_it", async () => {
    const [tigre] = await fotosDe("a60");
    const { data } = await dora.storage.from("fotos").download(tigre);
    expect(data!.size).toBeGreaterThan(0);
  });

  test("should_refuse_original_when_visitor_downloads_it", async () => {
    expect((await clienteVisitante().storage.from("fotos").download(TONHA)).data).toBeNull();
  });

  test("should_refuse_animal_when_dora_uses_photo_path_of_focinho", async () => {
    const [bella] = (await dora.from("animais").select("*").limit(1)).data!;
    const { error } = await dora.rpc("editar_animal", { p_id: bella.id, campos: { ...bella, fotos: await fotosDe("a48") } });
    expect([error?.code, await fotosDe(bella.id)]).toEqual(["23514", bella.fotos]);
  });

  test("should_refuse_animal_when_photo_is_an_image_in_text", async () => {
    const tonha = (await clienteFocinho.from("animais").select("*").eq("id", "a21").single()).data!;
    const { error } = await clienteFocinho.rpc("editar_animal", { p_id: "a21", campos: { ...tonha, fotos: [imagem("x")] } });
    expect(error?.code).toBe("23514");
  });

  test("should_refuse_publishing_when_animal_is_private", async () => {
    const [zeca] = await fotosDe("a48");
    const { error } = await clienteFocinho.storage.from("fotos").copy(zeca, zeca, { destinationBucket: "vitrine" });
    expect([error === null, await abrePublico(zeca)]).toEqual([false, false]);
  });

  test("should_deny_photo_check_when_visitor_calls_it", async () => {
    expect((await clienteVisitante().rpc("fotos_a_conferir")).error?.code).toBe("42501");
  });
});

describe("envio", () => {
  test("should_store_paths_in_order_when_animal_is_created_with_photos", async () => {
    const id = await focinho.animais.salvarAnimal({ ...bento, fotos: [imagem("frente"), imagem("perfil", "image/webp")] });
    const caminhos = await fotosDe(id);
    const textos = await Promise.all(caminhos.map(async (c) => (await clienteAdmin().storage.from("fotos").download(c)).data!.text()));
    expect([caminhos.every((c) => c.startsWith("focinho/")), textos]).toEqual([true, ["frente", "perfil"]]);
  });

  test("should_save_nothing_when_second_photo_is_refused", async () => {
    const antes = [await quantosNaPasta("fotos", "focinho"), (await focinho.animais.meusAnimais()).length];
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    await expect(focinho.animais.salvarAnimal({ ...bento, fotos: [imagem("frente"), imagem("nota", "text/plain")] })).rejects.toThrow(MENSAGEM_FOTOS_NAO_ENVIADAS);
    expect([await quantosNaPasta("fotos", "focinho"), (await focinho.animais.meusAnimais()).length]).toEqual(antes);
  });

  test("should_remove_uploaded_photo_when_database_refuses_animal", async () => {
    const antes = await quantosNaPasta("fotos", "dora");
    await expect(repositorioDe(dora).animais.editarAnimal("a21", { ...bento, fotos: [imagem("frente")] })).rejects.toThrow(/não existe no seu ambiente/);
    expect(await quantosNaPasta("fotos", "dora")).toBe(antes);
  });
});

describe("vitrine e limpeza", () => {
  test("should_open_photos_without_account_when_animals_are_in_showcase", async () => {
    const [animal] = await repositorioDe(clienteVisitante()).vitrine.vitrine();
    expect((await fetch(animal.fotos[0])).ok).toBe(true);
  });

  test("should_open_signed_photo_when_owner_reads_private_animal", async () => {
    const zeca = (await focinho.animais.meusAnimais()).find((a) => a.id === "a48")!;
    expect((await fetch(zeca.fotos[0])).ok).toBe(true);
  });

  test("should_withdraw_public_copy_when_animal_becomes_private", async () => {
    await focinho.animais.mudarNivel("a21", "privado");
    expect([await abrePublico(TONHA), await existe("fotos", TONHA)]).toEqual([false, true]);
  });

  test("should_publish_photo_when_animal_enters_showcase", async () => {
    await focinho.animais.mudarNivel("a48", "vitrine");
    await focinho.animais.mudarStatus("a48", "disponivel");
    expect(await abrePublico((await fotosDe("a48"))[0])).toBe(true);
  });

  test("should_not_report_failure_when_two_tabs_publish_same_photo", async () => {
    await clienteFocinho.rpc("mudar_status", { p_id: "a48", p_status: "disponivel" });
    await clienteFocinho.rpc("mudar_nivel", { p_id: "a48", p_nivel: "vitrine" });
    const registro = vi.spyOn(console, "error").mockImplementation(() => {});
    await Promise.all([1, 2, 3].map(() => conferirFotos({ cliente: clienteFocinho, armazenamento: memoria(), enderecoDoSite: "" })));
    const falhas = registro.mock.calls.map(([, erro]) => String(erro));
    expect([falhas, await abrePublico((await fotosDe("a48"))[0])]).toEqual([[], true]);
  });

  test("should_withdraw_public_copy_when_adoption_is_registered", async () => {
    const { animal_id: animalId } = (await clienteFocinho.from("solicitacoes").select("animal_id").eq("id", "s4").single()).data!;
    const [foto] = await fotosDe(animalId);
    await focinho.solicitacoes.registrarAdocao("s4", { data: Date.now() - 1000, observacoes: "" });
    expect(await abrePublico(foto)).toBe(false);
  });

  test("should_delete_file_when_photo_is_removed", async () => {
    await focinho.animais.editarAnimal("a21", { ...bento, fotos: [] });
    expect([await existe("fotos", TONHA), await existe("vitrine", TONHA)]).toEqual([false, false]);
  });

  test("should_delete_files_when_animal_is_deleted", async () => {
    await focinho.animais.excluirAnimal("a21");
    expect([await existe("fotos", TONHA), await existe("vitrine", TONHA)]).toEqual([false, false]);
  });

  test("should_withdraw_forgotten_copy_when_panel_opens", async () => {
    // Chamada direta: imita a aba fechada antes de recolher a cópia.
    await clienteFocinho.rpc("mudar_nivel", { p_id: "a21", p_nivel: "privado" });
    const publicaAntes = await abrePublico(TONHA);
    await focinho.animais.meusAnimais();
    expect([publicaAntes, await abrePublico(TONHA)]).toEqual([true, false]);
  });
});
