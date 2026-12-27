import { createClient } from "@supabase/supabase-js";
import { describe, expect, test } from "vitest";
import { CHAVE_DEMONSTRACAO_ANTIGA, criarRepositorioSupabase } from "@/infrastructure/supabase/repositorio-supabase";
import { CHAVE_FAVORITOS } from "@/infrastructure/supabase/vitrine";
import { memoria } from "./apoio";

// Criar o cliente não faz nenhum pedido; o endereço só precisa ter formato válido.
const clienteSemServidor = () => createClient("http://127.0.0.1:1", "chave-de-teste", { auth: { persistSession: false } });

describe("limpeza do navegador", () => {
  test("should_remove_old_demo_when_repository_is_created", async () => {
    const armazenamento = memoria();
    armazenamento.setItem(CHAVE_DEMONSTRACAO_ANTIGA, JSON.stringify({ animais: [{ id: "a21" }], sessao: "focinho" }));
    armazenamento.setItem(CHAVE_FAVORITOS, JSON.stringify(["a21", "a60"]));
    const repositorio = criarRepositorioSupabase({ cliente: clienteSemServidor(), armazenamento, enderecoDoSite: "http://localhost:3000" });
    expect([armazenamento.getItem(CHAVE_DEMONSTRACAO_ANTIGA), await repositorio.vitrine.favoritos()]).toEqual([null, ["a21", "a60"]]);
  });
});
