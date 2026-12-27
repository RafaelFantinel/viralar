// O que a suíte de contrato precisa de cada adaptador. Os mesmos testes rodam no mock e no Supabase local.
import type { Repositorio } from "@/application/portas";

/** Organizações dos dados fictícios iniciais. */
export type OrgSeed = "focinho" | "dora" | "caio";

export interface Fabrica {
  /** Repositório com os dados iniciais recriados; com orgId, já entra nessa conta. */
  abrir(orgId?: OrgSeed): Promise<Repositorio>;
  /** Troca a conta do repositório: na demonstração sem senha, no modo real com a senha das contas do seed. */
  entrarComo(repositorio: Repositorio, orgId: string): Promise<void>;
  /** Senha aceita pelas contas do seed. */
  senha: string;
  /** "Agora" de quem chama, para datas como a da adoção. No mock é o relógio fixo. */
  agora(): number;
}
