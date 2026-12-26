import { describe, expect, test } from "vitest";
import { AVISO_LIMITE, AVISO_TIPO, escolherArquivos, tornarCapa } from "@/components/painel/fotos";

const jpg = (nome: string) => ({ nome, type: "image/jpeg" });

describe("Fotos do animal", () => {
  test("should_ignore_file_and_warn_when_type_is_not_an_image", () => {
    const { aceitos, avisos } = escolherArquivos([{ nome: "ficha.pdf", type: "application/pdf" }, jpg("a")], 0);
    expect({ aceitos: aceitos.map((a) => a.nome), avisos }).toEqual({ aceitos: ["a"], avisos: [AVISO_TIPO] });
  });

  test("should_keep_first_files_and_warn_when_limit_is_passed", () => {
    const { aceitos, avisos } = escolherArquivos([jpg("a"), jpg("b"), jpg("c")], 3);
    expect({ aceitos: aceitos.map((a) => a.nome), avisos }).toEqual({ aceitos: ["a", "b"], avisos: [AVISO_LIMITE] });
  });

  test("should_move_photo_to_front_when_it_becomes_cover", () => {
    expect(tornarCapa(["1", "2", "3"], 2)).toEqual(["3", "1", "2"]);
  });
});
