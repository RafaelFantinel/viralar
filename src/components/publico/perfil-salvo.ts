// Respostas sobre casa e rotina guardadas só nesta aba, para "Encontrar meu par" e o formulário de interesse não perguntarem duas vezes.
import type { Perfil } from "@/domain/tipos";

export const CHAVE_PERFIL = "viralar:perfil";

export function lerPerfilSalvo(): Partial<Perfil> {
  try {
    const salvo = JSON.parse(sessionStorage.getItem(CHAVE_PERFIL) ?? "null") as unknown;
    return salvo && typeof salvo === "object" ? (salvo as Partial<Perfil>) : {};
  } catch {
    return {};
  }
}

export function esquecerPerfil() {
  try {
    sessionStorage.removeItem(CHAVE_PERFIL);
  } catch (erro) {
    console.warn("Não foi possível apagar o perfil desta aba.", erro);
  }
}

export function guardarPerfil(perfil: Perfil) {
  try {
    sessionStorage.setItem(CHAVE_PERFIL, JSON.stringify(perfil));
  } catch (erro) {
    // Sem armazenamento da aba (modo privado restrito): só perde a conveniência de não repetir as respostas.
    console.warn("Não foi possível guardar o perfil nesta aba.", erro);
  }
}
