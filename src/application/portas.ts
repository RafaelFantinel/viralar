// Contratos de acesso a dados. Hoje atendidos pelo mock em src/infrastructure/mock;
// depois, por um adaptador de backend real, sem mudar as telas.
import type { EtapaFunil, Indicadores } from "@/domain/indicadores";
import type {
  Adocao, Animal, Canais, EtapaAberta, Lar, Movimentacao, Nivel, Notificacao, Organizacao, OrganizacaoPublica, Perfil, Solicitacao, StatusManual, TipoOrganizacao,
} from "@/domain/tipos";

export interface CamposOrganizacao {
  tipo: TipoOrganizacao;
  nome: string;
  responsavel: string;
  cidade: string;
  uf: string;
  telefone: string;
  email: string;
  nivelPadrao: Nivel;
}

export interface AjustesOrganizacao {
  nome: string;
  responsavel: string;
  cidade: string;
  telefone: string;
  sobre: string;
  nivelPadrao: Nivel;
  canais: Canais;
}

export type CamposAnimal = Omit<Animal, "id" | "orgId" | "larId" | "cadastradoEm" | "status" | "nivel">;
export type CamposAnimalNovo = CamposAnimal & { status: StatusManual; nivel: Nivel };
export type CamposLar = Omit<Lar, "id" | "orgId">;

export interface CamposInteresse {
  nome: string;
  email: string;
  telefone: string;
  mensagem: string;
  perfil: Perfil;
  /** Declara ser maior de idade e ter lido o aviso de privacidade. */
  aceite: true;
  /** Opcional: ser considerado também para outros animais da organização. */
  outrosAnimais: boolean;
}

export interface RegistroAdocao { data: number; observacoes: string }

/** Como a organização logada enxerga um animal: o dela inteiro, ou só o perfil de um parceiro. */
export type AnimalNoPainel = { tipo: "proprio"; animal: Animal } | { tipo: "parceiro"; animal: Animal; org: OrganizacaoPublica };

/** demonstracao: dados fictícios no navegador. real: contas e dados no servidor. */
export type ModoDados = "demonstracao" | "real";

export interface RepositorioSessao {
  readonly modo: ModoDados;
  /** Organizações listadas como contas de demonstração; vazio no modo real. */
  contasDemo(): Promise<OrganizacaoPublica[]>;
  orgAtual(): Promise<Organizacao | null>;
  /** Entra sem senha numa conta de demonstração; recusado no modo real. */
  entrar(orgId: string): Promise<void>;
  entrarComEmail(email: string, senha: string): Promise<void>;
  sair(): Promise<void>;
  /** confirmarEmail: a conta só abre depois do link enviado por e-mail. */
  cadastrarOrganizacao(campos: CamposOrganizacao & { senha: string }): Promise<{ confirmarEmail: boolean }>;
  reenviarConfirmacao(email: string): Promise<void>;
  /** Envia o link para criar uma senha nova; a resposta é a mesma exista ou não a conta. */
  recuperarSenha(email: string): Promise<void>;
  /** Grava a senha nova de quem abriu o link de recuperação. */
  redefinirSenha(senha: string): Promise<void>;
  salvarOrganizacao(campos: AjustesOrganizacao): Promise<void>;
  /** Volta aos dados iniciais da demonstração; recusado no modo real. */
  recomecar(): Promise<void>;
}

/** O que qualquer pessoa vê, sem login. */
export interface RepositorioVitrine {
  vitrine(): Promise<Animal[]>;
  organizacoes(): Promise<OrganizacaoPublica[]>;
  animalPublico(id: string): Promise<Animal | undefined>;
  enviarInteresse(animalId: string, campos: CamposInteresse): Promise<string>;
  favoritos(): Promise<string[]>;
  alternarFavorito(animalId: string): Promise<boolean>;
  /** Apaga o que o visitante deixou neste navegador. Na demonstração, volta aos dados iniciais. */
  esquecerNavegador(): Promise<void>;
}

/** Gestão de animais, lares e histórico da organização logada. */
export interface RepositorioAnimais {
  meusAnimais(): Promise<Animal[]>;
  animalNoPainel(id: string): Promise<AnimalNoPainel | undefined>;
  salvarAnimal(campos: CamposAnimalNovo): Promise<string>;
  editarAnimal(id: string, campos: CamposAnimal): Promise<void>;
  mudarStatus(id: string, status: StatusManual): Promise<void>;
  mudarNivel(id: string, nivel: Nivel): Promise<void>;
  moverParaLar(id: string, larId: string | null): Promise<void>;
  excluirAnimal(id: string): Promise<void>;
  meusLares(): Promise<Lar[]>;
  salvarLar(campos: CamposLar, id?: string): Promise<void>;
  /** Apaga os dados de quem cuida do lar; os animais que estavam lá voltam para a sede. */
  excluirLar(id: string): Promise<void>;
  minhasMovimentacoes(): Promise<Movimentacao[]>;
}

/** Interessados e adoções: só a organização dona do animal enxerga. */
export interface RepositorioSolicitacoes {
  minhasSolicitacoes(): Promise<Solicitacao[]>;
  moverSolicitacao(id: string, etapa: EtapaAberta): Promise<void>;
  anotar(id: string, anotacoes: string): Promise<void>;
  encerrar(id: string, motivo: string): Promise<void>;
  registrarAdocao(id: string, registro: RegistroAdocao): Promise<{ animal: Animal; encerradas: number }>;
  minhasAdocoes(): Promise<Adocao[]>;
  registrarDevolucao(adocaoId: string): Promise<void>;
  /** A pessoa não quer mais ser considerada para outros animais. */
  retirarOutrosAnimais(id: string): Promise<void>;
  /** Apaga os dados da pessoa. Recusado enquanto houver uma adoção em vigor. */
  excluirSolicitacao(id: string): Promise<void>;
}

export interface RepositorioRede {
  animaisDaRede(): Promise<Animal[]>;
  oferecerAjuda(animalId: string, tipo: string, mensagem: string): Promise<void>;
  minhasNotificacoes(): Promise<Notificacao[]>;
  lerNotificacao(id: string): Promise<void>;
  lerTodas(): Promise<void>;
  /** Números somados de toda a rede, sem dados pessoais. */
  indicadores(): Promise<Indicadores>;
  /** Funil só com as solicitações da própria organização. */
  meuFunil(): Promise<EtapaFunil[]>;
}

export interface Repositorio {
  sessao: RepositorioSessao;
  vitrine: RepositorioVitrine;
  animais: RepositorioAnimais;
  solicitacoes: RepositorioSolicitacoes;
  rede: RepositorioRede;
}

/** O mínimo de Storage que o mock usa; permite testar com um armazenamento em memória. */
export interface Armazenamento {
  getItem(chave: string): string | null;
  setItem(chave: string, valor: string): void;
}
