import type { Animal, OrganizacaoPublica } from "@/domain/tipos";

/** O que qualquer visitante vê, lido numa vez só. */
export interface VitrinePublica {
  animais: Animal[];
  organizacoes: OrganizacaoPublica[];
  /** Quando foi lida. "Espera há..." parte daqui, para o HTML do servidor e o do navegador saírem iguais. */
  agora: number;
}
