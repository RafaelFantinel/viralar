import { describe, expect, test } from "vitest";
import type { Repositorio } from "@/application/portas";
import { ErroDeUso } from "@/application/erros";
import { imagem } from "../../apoio/imagens";
import { bento } from "./animais-e-lares";
import type { Fabrica } from "./fabrica";

const comFotos = { ...bento, fotos: [imagem("frente"), imagem("perfil")] };
// No servidor o endereço tem uma assinatura que muda a cada leitura.
const semAssinatura = (fotos: string[]) => fotos.map((f) => f.split("?")[0]);
const fotosDe = async (r: Repositorio, id: string) => semAssinatura((await r.animais.meusAnimais()).find((a) => a.id === id)!.fotos);

export function contratoFotos(f: Fabrica) {
  describe("fotos", () => {
    test("should_keep_two_photos_when_animal_is_created_with_them", async () => {
      const r = await f.abrir("focinho");
      expect(new Set(await fotosDe(r, await r.animais.salvarAnimal(comFotos))).size).toBe(2);
    });

    test("should_keep_only_second_photo_when_first_is_removed", async () => {
      const r = await f.abrir("focinho");
      const id = await r.animais.salvarAnimal(comFotos);
      const [, segunda] = (await r.animais.meusAnimais()).find((a) => a.id === id)!.fotos;
      await r.animais.editarAnimal(id, { ...bento, fotos: [segunda] });
      expect(await fotosDe(r, id)).toEqual(semAssinatura([segunda]));
    });

    test("should_keep_photos_when_another_org_tries_to_edit", async () => {
      const r = await f.abrir("focinho");
      const id = await r.animais.salvarAnimal(comFotos);
      const antes = await fotosDe(r, id);
      await f.entrarComo(r, "dora");
      await expect(r.animais.editarAnimal(id, { ...bento, fotos: [imagem("invasora")] })).rejects.toBeInstanceOf(ErroDeUso);
      await f.entrarComo(r, "focinho");
      expect(await fotosDe(r, id)).toEqual(antes);
    });
  });
}
