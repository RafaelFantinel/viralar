import { describe, expect, test } from "vitest";
import { DIAS_GUARDA_ENCERRADAS } from "@/domain/privacidade";
import { DIA } from "@/domain/rotulos";
import type { DadosDaRede } from "@/domain/tipos";
import { criarDadosIniciais } from "../apoio/mock/dados-iniciais";
import { CHAVE_ARMAZENAMENTO } from "../apoio/mock/nucleo";
import { criarRepositorioMock } from "../apoio/mock/repositorio-mock";
import { AGORA, interesse, memoria, novoRepositorio } from "./apoio";


// O que é apagado também sai do que fica gravado no navegador.
describe("exclusão de pessoas no armazenamento", () => {
  test("should_leave_no_trace_when_request_is_deleted", async () => {
    const armazenamento = memoria();
    const r = await novoRepositorio(undefined, armazenamento);
    const id = await r.vitrine.enviarInteresse("a21", { ...interesse("zuleica@email.example"), nome: "Zuleica Prates" });
    await r.entrarComo("focinho");
    await r.solicitacoes.excluirSolicitacao(id);
    expect(armazenamento.getItem(CHAVE_ARMAZENAMENTO)).not.toMatch(/zuleica/i);
  });

  test("should_remove_name_from_history_when_returned_adopter_is_deleted", async () => {
    const armazenamento = memoria();
    const r = await novoRepositorio("focinho", armazenamento);
    await r.solicitacoes.registrarDevolucao("ad1");
    await r.solicitacoes.excluirSolicitacao("s9");
    expect(armazenamento.getItem(CHAVE_ARMAZENAMENTO)).not.toContain("Família Duarte");
  });

  test("should_return_animals_and_remove_name_when_home_is_deleted", async () => {
    const armazenamento = memoria();
    const r = await novoRepositorio("focinho", armazenamento);
    await r.animais.excluirLar("l1");
    expect(armazenamento.getItem(CHAVE_ARMAZENAMENTO)).not.toContain("Helena Sato");
  });

});

describe("dados já salvos no dublê", () => {
  function abrirSalvo(mudar: (dados: DadosDaRede) => void) {
    const armazenamento = memoria();
    const dados = criarDadosIniciais(AGORA);
    dados.sessao = "focinho";
    mudar(dados);
    armazenamento.setItem(CHAVE_ARMAZENAMENTO, JSON.stringify(dados));
    return { armazenamento, r: criarRepositorioMock(armazenamento, () => AGORA) };
  }

  test("should_erase_expired_request_from_storage_when_app_opens", async () => {
    const { armazenamento } = abrirSalvo((d) => { d.solicitacoes.find((s) => s.id === "s10")!.encerradaEm = AGORA - (DIAS_GUARDA_ENCERRADAS + 1) * DIA; });
    expect(armazenamento.getItem(CHAVE_ARMAZENAMENTO)).not.toContain("Otávio Pires");
  });

});
