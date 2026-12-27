import type { Armazenamento, CamposInteresse } from "@/application/portas";
import type { Perfil } from "@/domain/tipos";
import { criarRepositorioMock, type RepositorioDeTeste } from "../apoio/mock/repositorio-mock";

export const AGORA = new Date(2026, 5, 15, 12).getTime();

export interface Memoria extends Armazenamento { cheia: boolean; mapa: Map<string, string> }

export function memoria(): Memoria {
  const mapa = new Map<string, string>();
  return {
    cheia: false,
    mapa,
    getItem: (k) => mapa.get(k) ?? null,
    setItem(k, v) {
      if (this.cheia) throw new Error("QuotaExceeded");
      mapa.set(k, v);
    },
    removeItem: (k) => { mapa.delete(k); },
  };
}

export async function novoRepositorio(orgId?: string, armazenamento: Armazenamento = memoria()): Promise<RepositorioDeTeste> {
  const repositorio = criarRepositorioMock(armazenamento, () => AGORA);
  if (orgId) await repositorio.entrarComo(orgId);
  return repositorio;
}

export const perfilBase: Perfil = {
  especie: "cao", porte: "", moradia: "casa_quintal", horasSozinho: 4, criancas: false, caes: false, gatos: false, energia: 2, experiencia: 2, cidade: "Campinas",
};

export const interesse = (email = "ana@email.example", perfil = perfilBase): CamposInteresse =>
  ({ nome: "Ana", email, telefone: "(19) 91234-5678", mensagem: "", perfil, aceite: true, verificacao: "token-de-teste", outrosAnimais: false });
