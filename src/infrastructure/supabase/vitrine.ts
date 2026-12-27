import { interesseEsquema } from "@/application/esquemas";
import { validar } from "@/application/esquemas/validar";
import type { RepositorioVitrine } from "@/application/portas";
import { calcularCompatibilidade } from "@/domain/compatibilidade";
import { VERSAO_PRIVACIDADE } from "@/domain/privacidade";
import type { Animal, OrganizacaoPublica } from "@/domain/tipos";
import { animalDaLinha, organizacaoPublicaDaLinha } from "./conversao";
import type { Contexto } from "./contexto";
import { chamar, chamarFuncao } from "./erros";
import { comFotosPublicas } from "./fotos";

// Favoritos são do visitante, que não tem conta: ficam só neste navegador.
export const CHAVE_FAVORITOS = "viralar:favoritos";

type Linhas = Record<string, unknown>[];

export function criarVitrineSupabase(ctx: Contexto): RepositorioVitrine {
  const { cliente, armazenamento } = ctx;
  const animalDaVitrine = (linha: Record<string, unknown>) => comFotosPublicas(ctx, animalDaLinha(linha));
  function favoritos(): string[] {
    try {
      const salvos: unknown = JSON.parse(armazenamento.getItem(CHAVE_FAVORITOS) ?? "[]");
      return Array.isArray(salvos) ? salvos.filter((f): f is string => typeof f === "string") : [];
    } catch {
      return [];
    }
  }
  const organizacoes = async (): Promise<OrganizacaoPublica[]> => (await chamar<Linhas>(cliente, "organizacoes_publicas")).map(organizacaoPublicaDaLinha);
  const animalPublico = async (id: string): Promise<Animal | undefined> => {
    const [linha] = await chamar<Linhas>(cliente, "animal_publico", { p_id: id });
    return linha && animalDaVitrine(linha);
  };

  return {
    vitrine: async () => (await chamar<Linhas>(cliente, "vitrine")).map(animalDaVitrine),
    organizacoes,
    animalPublico,
    async enviarInteresse(animalId, dados) {
      const { nome, email, telefone, mensagem, perfil, outrosAnimais, verificacao } = validar(interesseEsquema, dados);
      // A nota só entra no aviso para a organização; o banco confere se o animal está na vitrine.
      const [animal, orgs] = await Promise.all([animalPublico(animalId), organizacoes()]);
      const cidade = orgs.find((o) => o.id === animal?.orgId)?.cidade ?? "";
      const nota = animal ? calcularCompatibilidade(perfil, animal, cidade).nota : 0;
      const { id } = await chamarFuncao<{ id: string }>(cliente, "enviar-interesse", {
        verificacao, animalId, campos: { nome, email, telefone, mensagem, perfil, outros_animais: outrosAnimais }, versao: VERSAO_PRIVACIDADE, nota,
      });
      return id;
    },
    favoritos: async () => favoritos(),
    async alternarFavorito(animalId) {
      const atuais = favoritos();
      const marcado = atuais.includes(animalId);
      armazenamento.setItem(CHAVE_FAVORITOS, JSON.stringify(marcado ? atuais.filter((f) => f !== animalId) : [...atuais, animalId]));
      return !marcado;
    },
    // Os pedidos enviados ficam com as organizações; daqui só sai o que é deste navegador.
    async esquecerNavegador() {
      armazenamento.setItem(CHAVE_FAVORITOS, "[]");
    },
  };
}
