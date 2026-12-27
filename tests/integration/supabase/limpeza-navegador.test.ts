// A rede fictícia que o antigo modo demonstração deixou no navegador sai sem mexer em nada do servidor.
import { beforeAll, describe, expect, test } from "vitest";
import { CHAVE_DEMONSTRACAO_ANTIGA, criarRepositorioSupabase } from "@/infrastructure/supabase/repositorio-supabase";
import { criarDadosIniciais } from "../../apoio/mock/dados-iniciais";
import { memoria } from "../apoio";
import { clienteAdmin, clienteDaConta, EMAILS_SEED, recriarDados } from "./ambiente";

const ORGS = ["focinho", "dora"];

interface Linha { id: string; org_id: string }

async function ler(tabela: string, colunas: string): Promise<Linha[]> {
  const { data, error } = await clienteAdmin().from(tabela).select(colunas).in("org_id", ORGS).order("id");
  if (error || !data?.length) throw new Error(`Não leu ${tabela}: ${error?.message ?? "nenhuma linha"}`);
  return data as unknown as Linha[];
}

async function retratoDoServidor() {
  const [animais, solicitacoes, lares] = await Promise.all([
    ler("animais", "id, org_id, status, nivel, lar_id"),
    ler("solicitacoes", "id, org_id, etapa"),
    ler("lares", "id, org_id"),
  ]);
  return { animais, solicitacoes, lares };
}

describe("limpeza da demonstração antiga", () => {
  beforeAll(recriarDados);

  test("should_keep_server_data_and_isolation_when_old_demo_is_removed", async () => {
    const antes = await retratoDoServidor();
    // A demonstração guardada usa os mesmos ids do seed, com Tonha (Focinho Livre) já adotada e a sessão de Dora.
    const demonstracao = { ...criarDadosIniciais(Date.now()), sessao: "dora" };
    demonstracao.animais.find((a) => a.id === "a21")!.status = "adotado";
    const armazenamento = memoria();
    armazenamento.setItem(CHAVE_DEMONSTRACAO_ANTIGA, JSON.stringify(demonstracao));

    const cliente = await clienteDaConta(EMAILS_SEED.dora);
    const repositorio = criarRepositorioSupabase({ cliente, armazenamento, enderecoDoSite: "http://localhost:3000" });
    const donosDosAnimaisDeDora = new Set((await repositorio.animais.meusAnimais()).map((a) => a.orgId));
    const solicitacoesDeDora = await repositorio.solicitacoes.minhasSolicitacoes();
    const animaisDeDora = new Set(antes.animais.filter((a) => a.org_id === "dora").map((a) => a.id));

    expect({
      apagou: armazenamento.getItem(CHAVE_DEMONSTRACAO_ANTIGA),
      servidorIgual: await retratoDoServidor(),
      donos: [...donosDosAnimaisDeDora],
      solicitacoesSoDeDora: solicitacoesDeDora.every((s) => animaisDeDora.has(s.animalId)),
    }).toEqual({ apagou: null, servidorIgual: antes, donos: ["dora"], solicitacoesSoDeDora: true });
  });
});
