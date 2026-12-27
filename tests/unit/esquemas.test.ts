import { describe, expect, test } from "vitest";
import type { z } from "zod";
import {
  ajudaEsquema, ajustesEsquema, animalNovoEsquema, anotacoesEsquema, encerramentoEsquema, entrarEsquema, formularioAdocaoEsquema,
  interesseEsquema, larEsquema, novaSenhaEsquema, cadastroEsquema, organizacaoEsquema,
} from "@/application/esquemas";
import { validar } from "@/application/esquemas/validar";
import { ErroDeUso } from "@/application/erros";
import { dataParaCampo } from "@/domain/texto";

const AGORA = new Date(2026, 5, 15, 12).getTime();
const primeiraMensagem = (esquema: z.ZodType, dados: unknown) => {
  const r = esquema.safeParse(dados);
  return r.success ? "" : r.error.issues[0].message;
};

const perfil = { especie: "", porte: "", moradia: "casa", horasSozinho: 6, energia: 2, experiencia: 1, criancas: false, caes: true, gatos: false, cidade: "Campinas" };
const interesse = { nome: "Ana Lima", email: "ana@email.example", telefone: "(19) 91234-5678", mensagem: "", perfil, aceite: true, verificacao: "token-de-teste", outrosAnimais: false };
const org = { tipo: "ong", nome: "Patas do Sul", responsavel: "Lia", cidade: "Itu", uf: "sp", telefone: "(11) 91234-5678", email: "patas@x.example", nivelPadrao: "rede" };
const animal = {
  nome: "Bento", raca: "", historia: "", especie: "cao", sexo: "M", porte: "medio", idadeMeses: 12, energia: 2, horasSozinho: 6, experiencia: 0,
  criancas: null, caes: true, gatos: false, precisaQuintal: false, castrado: true, vacinado: true, vermifugado: true, fotos: [], status: "disponivel", nivel: "vitrine",
};
const lar = { nome: "Helena", telefone: "(19) 9", bairro: "Centro", cidade: "Campinas", capacidade: 2, aceita: ["cao"], disponivelAte: null, ativo: true, obs: "" };

describe("interesse", () => {
  test("should_accept_form_when_fields_are_valid", () => {
    expect(interesseEsquema.safeParse(interesse).success).toBe(true);
  });

  test("should_show_prototype_message_when_phone_has_no_area_code", () => {
    expect(primeiraMensagem(interesseEsquema, { ...interesse, telefone: "1234" })).toBe("Use DDD e número, como (19) 91234-5678.");
  });

  test("should_require_consent_when_sending_interest", () => {
    expect(primeiraMensagem(interesseEsquema, { ...interesse, aceite: false })).toBe("Marque para continuar.");
  });

  test("should_ask_for_city_when_profile_city_is_empty", () => {
    expect(primeiraMensagem(interesseEsquema, { ...interesse, perfil: { ...perfil, cidade: " " } })).toBe("Informe a sua cidade.");
  });
});

describe("organização e acesso", () => {
  test("should_uppercase_state_when_org_is_valid", () => {
    expect(organizacaoEsquema.parse(org).uf).toBe("SP");
  });

  test("should_reject_state_when_it_is_not_two_letters", () => {
    expect(primeiraMensagem(organizacaoEsquema, { ...org, uf: "S1" })).toBe("Use a sigla, como SP.");
  });

  test("should_accept_login_when_email_and_password_are_filled", () => {
    expect(entrarEsquema.safeParse({ email: "dora@protetora.example", senha: "x" }).success).toBe(true);
  });

  test("should_ask_for_complete_email_when_login_email_is_invalid", () => {
    expect(primeiraMensagem(entrarEsquema, { email: "dora", senha: "x" })).toBe("Use um e-mail completo, como nome@email.com.");
  });

  test("should_accept_signup_when_password_is_long_enough_and_confirmed", () => {
    expect(cadastroEsquema.safeParse({ ...org, senha: "segredo-forte", confirmacao: "segredo-forte" }).success).toBe(true);
  });

  test("should_ask_for_8_characters_when_signup_password_is_short", () => {
    expect(primeiraMensagem(cadastroEsquema, { ...org, senha: "abc123", confirmacao: "abc123" })).toBe("Use pelo menos 8 caracteres.");
  });

  test("should_point_to_confirmation_when_passwords_differ", () => {
    const resultado = novaSenhaEsquema.safeParse({ senha: "segredo-forte", confirmacao: "segredo-fraco" });
    expect(resultado.error?.issues[0]).toMatchObject({ message: "As senhas não conferem.", path: ["confirmacao"] });
  });

  test("should_accept_settings_when_fields_are_valid", () => {
    const ajustes = { nome: "Focinho", responsavel: "Marina", cidade: "Campinas", telefone: "(19) 9", sobre: "", nivelPadrao: "vitrine", canais: { painel: true, email: false, whatsapp: false } };
    expect(ajustesEsquema.safeParse(ajustes).success).toBe(true);
  });

  test("should_reject_settings_when_name_is_empty", () => {
    expect(primeiraMensagem(ajustesEsquema, { nome: "" })).toBe("Preencha este campo.");
  });
});

describe("animal e lar", () => {
  test("should_default_breed_to_srd_when_breed_is_empty", () => {
    expect(animalNovoEsquema.parse(animal).raca).toBe("SRD");
  });

  test("should_ask_for_name_when_animal_name_is_empty", () => {
    expect(primeiraMensagem(animalNovoEsquema, { ...animal, nome: "" })).toBe("Dê um nome, mesmo que provisório.");
  });

  test("should_reject_sixth_photo_when_animal_has_five", () => {
    expect(primeiraMensagem(animalNovoEsquema, { ...animal, fotos: Array(6).fill("x") })).toBe("Cada animal pode ter até 5 fotos.");
  });

  test("should_accept_home_when_fields_are_valid", () => {
    expect(larEsquema.safeParse(lar).success).toBe(true);
  });

  test("should_require_species_when_home_accepts_none", () => {
    expect(primeiraMensagem(larEsquema, { ...lar, aceita: [] })).toBe("Marque pelo menos uma espécie que o lar recebe.");
  });
});

describe("adoção, encerramento, ajuda e anotações", () => {
  test("should_accept_adoption_when_date_is_today_and_term_is_signed", () => {
    expect(formularioAdocaoEsquema(AGORA).safeParse({ data: dataParaCampo(AGORA), observacoes: "", termo: true }).success).toBe(true);
  });

  test("should_reject_adoption_when_date_is_in_the_future", () => {
    expect(primeiraMensagem(formularioAdocaoEsquema(AGORA), { data: dataParaCampo(AGORA + 86_400_000), observacoes: "", termo: true })).toBe("Use uma data até hoje.");
  });

  test("should_accept_closing_when_reason_is_listed", () => {
    expect(encerramentoEsquema.safeParse({ motivo: "Interessado desistiu" }).success).toBe(true);
  });

  test("should_reject_closing_when_reason_is_not_listed", () => {
    expect(encerramentoEsquema.safeParse({ motivo: "Outro" }).success).toBe(false);
  });

  test("should_accept_help_when_message_is_long_enough", () => {
    expect(ajudaEsquema.safeParse({ tipo: "perguntou sobre", mensagem: "Ainda precisa de lar?" }).success).toBe(true);
  });

  test("should_ask_for_longer_message_when_help_message_is_short", () => {
    expect(primeiraMensagem(ajudaEsquema, { tipo: "perguntou sobre", mensagem: "Oi" })).toBe("Use pelo menos 5 caracteres.");
  });

  test("should_accept_notes_when_within_limit", () => {
    expect(anotacoesEsquema.safeParse({ anotacoes: "Ligar amanhã" }).success).toBe(true);
  });

  test("should_reject_notes_when_over_limit", () => {
    expect(anotacoesEsquema.safeParse({ anotacoes: "a".repeat(1001) }).success).toBe(false);
  });

  test("should_raise_usage_error_when_adapter_receives_invalid_data", () => {
    expect(() => validar(ajudaEsquema, { tipo: "x", mensagem: "" })).toThrow(ErroDeUso);
  });
});
