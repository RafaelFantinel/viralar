import { AuthApiError, AuthSessionMissingError } from "@supabase/supabase-js";
import { describe, expect, test } from "vitest";
import { ErroDeUso, ErroEmailNaoConfirmado, MENSAGEM_NAO_ENTROU, MENSAGEM_SEM_SESSAO } from "@/application/erros";
import { MENSAGEM_MUITAS_TENTATIVAS, traduzirErro } from "@/infrastructure/supabase/erros";

const doBanco = (code: string, message: string, hint = "") => ({ code, message, hint, details: "" });
const deConta = (code: string) => new AuthApiError("detalhe interno", 400, code);
const comoPessoaVe = (erro: Error) => ({ deUso: erro instanceof ErroDeUso, mensagem: erro.message });

describe("tradução de erros do Supabase", () => {
  test("should_show_rule_message_when_database_refuses_with_usage_hint", () => {
    expect(comoPessoaVe(traduzirErro(doBanco("P0001", "Tonha já foi adotado.", "erro_de_uso")))).toEqual({ deUso: true, mensagem: "Tonha já foi adotado." });
  });

  test("should_keep_error_internal_when_database_fails_without_usage_hint", () => {
    expect(traduzirErro(doBanco("23514", "new row violates check constraint"))).not.toBeInstanceOf(ErroDeUso);
  });

  test("should_ask_to_sign_in_when_database_denies_permission", () => {
    expect(traduzirErro(doBanco("42501", "permission denied for table animais")).message).toBe(MENSAGEM_SEM_SESSAO);
  });

  test("should_ask_to_sign_in_when_token_has_expired", () => {
    expect(traduzirErro(doBanco("PGRST303", "JWT expired")).message).toBe(MENSAGEM_SEM_SESSAO);
  });

  test("should_not_reveal_which_field_failed_when_credentials_are_invalid", () => {
    expect(traduzirErro(deConta("invalid_credentials")).message).toBe(MENSAGEM_NAO_ENTROU);
  });

  test("should_offer_new_link_when_email_is_not_confirmed", () => {
    expect(traduzirErro(deConta("email_not_confirmed"))).toBeInstanceOf(ErroEmailNaoConfirmado);
  });

  test.each(["over_request_rate_limit", "over_email_send_rate_limit"])("should_ask_to_wait_when_auth_answers_%s", (codigo) => {
    expect(traduzirErro(deConta(codigo)).message).toBe(MENSAGEM_MUITAS_TENTATIVAS);
  });

  test("should_ask_to_sign_in_when_session_is_missing", () => {
    expect(traduzirErro(new AuthSessionMissingError()).message).toBe(MENSAGEM_SEM_SESSAO);
  });

  test("should_keep_error_internal_when_auth_code_is_unknown", () => {
    expect(traduzirErro(deConta("unexpected_failure"))).not.toBeInstanceOf(ErroDeUso);
  });

  test("should_keep_error_internal_when_network_fails", () => {
    expect(traduzirErro(new TypeError("fetch failed"))).not.toBeInstanceOf(ErroDeUso);
  });
});
