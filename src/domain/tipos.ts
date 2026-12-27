// Modelo de dados da rede. Datas são milissegundos desde 1970 (como Date.now()).

export type Especie = "cao" | "gato";
export type Porte = "pequeno" | "medio" | "grande";
export type Sexo = "F" | "M";
export type FaixaIdade = "filhote" | "jovem" | "adulto" | "idoso";
export type Energia = 1 | 2 | 3;
export type Experiencia = 0 | 1 | 2;
export type Moradia = "apartamento" | "casa" | "casa_quintal";
export type Status = "disponivel" | "reservado" | "tratamento" | "indisponivel" | "adotado";
export type StatusManual = Exclude<Status, "adotado">;
export type Nivel = "privado" | "rede" | "vitrine";
export type Etapa = "nova" | "analise" | "visita" | "adotada" | "encerrada";
export type EtapaAberta = "nova" | "analise" | "visita";
export type TipoOrganizacao = "ong" | "protetor";
export type TipoMovimentacao = "entrada" | "status" | "lar" | "compartilhamento" | "adocao" | "devolucao" | "edicao";
export type TipoNotificacao = "interesse" | "rede";
/** true = convive, false = não convive, null = ainda não testado. */
export type Convivio = boolean | null;

export interface Canais {
  painel: true;
  email: boolean;
  whatsapp: boolean;
}

export interface Organizacao {
  id: string;
  nome: string;
  tipo: TipoOrganizacao;
  responsavel: string;
  cidade: string;
  uf: string;
  cor: string;
  email: string;
  telefone: string;
  sobre: string;
  nivelPadrao: Nivel;
  canais: Canais;
}

/** O que o público e as outras organizações veem: sem contato, responsável ou preferências. */
export type OrganizacaoPublica = Pick<Organizacao, "id" | "nome" | "tipo" | "cidade" | "uf" | "cor" | "sobre">;

export interface Animal {
  id: string;
  orgId: string;
  nome: string;
  especie: Especie;
  sexo: Sexo;
  porte: Porte;
  idadeMeses: number;
  raca: string;
  fotos: string[];
  energia: Energia;
  criancas: Convivio;
  caes: Convivio;
  gatos: Convivio;
  horasSozinho: number;
  precisaQuintal: boolean;
  experiencia: Experiencia;
  cadastradoEm: number;
  status: Status;
  nivel: Nivel;
  larId: string | null;
  historia: string;
  castrado: boolean;
  vacinado: boolean;
  vermifugado: boolean;
}

export interface Lar {
  id: string;
  orgId: string;
  nome: string;
  bairro: string;
  cidade: string;
  telefone: string;
  capacidade: number;
  aceita: Especie[];
  disponivelAte: number | null;
  ativo: boolean;
  obs: string;
}

/** Respostas da pessoa sobre a casa. Campos vazios ('') significam "sem preferência". */
export interface Perfil {
  especie: Especie | "";
  porte: Porte | "";
  moradia: Moradia;
  horasSozinho: number;
  criancas: boolean;
  caes: boolean;
  gatos: boolean;
  energia: Energia;
  experiencia: Experiencia;
  cidade: string;
}

export interface Solicitacao {
  id: string;
  animalId: string;
  orgId: string;
  nome: string;
  email: string;
  telefone: string;
  mensagem: string;
  perfil: Perfil;
  etapa: Etapa;
  criadaEm: number;
  motivo: string;
  anotacoes: string;
  /** A pessoa aceitou ser considerada para outros animais da mesma organização. */
  outrosAnimais: boolean;
  /** Aviso de privacidade lido no envio; null em solicitações anteriores a esse registro. */
  privacidade: { versao: string; em: number } | null;
  encerradaEm: number | null;
}

export interface Movimentacao {
  id: string;
  orgId: string;
  animalId: string;
  tipo: TipoMovimentacao;
  texto: string;
  data: number;
  /** Solicitação ou lar citado no texto; o nome só entra na leitura. */
  pessoaId?: string;
}

export interface Notificacao {
  id: string;
  orgId: string;
  tipo: TipoNotificacao;
  texto: string;
  detalhe: string;
  link: string;
  data: number;
  lida: boolean;
  /** Solicitação citada no texto; o nome só entra na leitura. */
  pessoaId?: string;
}

export interface Adocao {
  id: string;
  orgId: string;
  animalId: string;
  solicitacaoId: string;
  adotante: string;
  cidade: string;
  data: number;
  observacoes: string;
  devolvidaEm?: number;
}

export interface HistoricoAdocoes {
  /** Adoções dos meses anteriores ao atual, do mais antigo ao mais recente. */
  adocoes: number[];
  diasMedios: number;
}

/** A rede inteira num objeto só: formato do dublê de teste e dos dados do seed. */
export interface DadosDaRede {
  organizacoes: Organizacao[];
  animais: Animal[];
  lares: Lar[];
  solicitacoes: Solicitacao[];
  movimentacoes: Movimentacao[];
  notificacoes: Notificacao[];
  adocoes: Adocao[];
  historicoAdocoes: Record<string, HistoricoAdocoes>;
  favoritos: string[];
  sessao: string | null;
}
