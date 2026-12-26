import { describe, expect, test } from "vitest";
import { DIAS_GUARDA_ENCERRADAS, guardaVencida } from "@/domain/privacidade";
import { DIA } from "@/domain/rotulos";

const AGORA = new Date(2026, 5, 15, 12).getTime();
const encerradaHa = (dias: number) => ({ id: "s1", etapa: "encerrada" as const, encerradaEm: AGORA - dias * DIA });

describe("prazo de guarda", () => {
  test("should_expire_when_closed_longer_than_limit", () => {
    expect(guardaVencida(encerradaHa(DIAS_GUARDA_ENCERRADAS + 1), [], AGORA)).toBe(true);
  });

  test("should_keep_when_limit_is_reached_but_not_passed", () => {
    expect(guardaVencida(encerradaHa(DIAS_GUARDA_ENCERRADAS), [], AGORA)).toBe(false);
  });

  test("should_keep_when_request_is_linked_to_an_adoption", () => {
    expect(guardaVencida(encerradaHa(DIAS_GUARDA_ENCERRADAS + 1), [{ solicitacaoId: "s1" }], AGORA)).toBe(false);
  });

  test("should_keep_when_request_is_still_open", () => {
    expect(guardaVencida({ id: "s1", etapa: "nova", encerradaEm: null }, [], AGORA)).toBe(false);
  });
});
