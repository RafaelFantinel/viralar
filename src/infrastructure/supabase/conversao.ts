// Linhas do banco (snake_case, datas ISO) ↔ tipos do domínio (camelCase, milissegundos).
// Campo a campo, como organizacaoPublica: uma coluna nova não chega à tela por esquecimento.
import type { CamposAnimal, CamposLar } from "@/application/portas";
import type {
  Adocao, Animal, Convivio, Energia, Experiencia, Lar, Movimentacao, Notificacao, Organizacao, OrganizacaoPublica, Perfil, Solicitacao,
} from "@/domain/tipos";

type Linha = Record<string, unknown>;

export const paraMs = (iso: unknown): number => Date.parse(String(iso));
export const paraMsOuNulo = (iso: unknown): number | null => (iso == null ? null : paraMs(iso));
export const paraIso = (ms: number | null): string | null => (ms == null ? null : new Date(ms).toISOString());

export const organizacaoPublicaDaLinha = (l: Linha): OrganizacaoPublica => ({
  id: l.id as string, nome: l.nome as string, tipo: l.tipo as OrganizacaoPublica["tipo"], cidade: l.cidade as string,
  uf: l.uf as string, cor: l.cor as string, sobre: l.sobre as string,
});

/** Linha de organizacoes com o contato junto (select com organizacoes_contato). */
export function organizacaoDaLinha(l: Linha): Organizacao {
  const contato = l.organizacoes_contato as Linha;
  return {
    ...organizacaoPublicaDaLinha(l), responsavel: contato.responsavel as string, email: contato.email as string,
    telefone: contato.telefone as string, nivelPadrao: contato.nivel_padrao as Organizacao["nivelPadrao"], canais: contato.canais as Organizacao["canais"],
  };
}

export const animalDaLinha = (l: Linha): Animal => ({
  id: l.id as string, orgId: l.org_id as string, nome: l.nome as string, especie: l.especie as Animal["especie"], sexo: l.sexo as Animal["sexo"],
  porte: l.porte as Animal["porte"], idadeMeses: l.idade_meses as number, raca: l.raca as string, fotos: (l.fotos as string[]) ?? [],
  energia: l.energia as Energia, criancas: l.criancas as Convivio, caes: l.caes as Convivio, gatos: l.gatos as Convivio,
  horasSozinho: l.horas_sozinho as number, precisaQuintal: l.precisa_quintal as boolean, experiencia: l.experiencia as Experiencia,
  cadastradoEm: paraMs(l.cadastrado_em), status: l.status as Animal["status"], nivel: l.nivel as Animal["nivel"],
  larId: (l.lar_id as string | null) ?? null, historia: l.historia as string, castrado: l.castrado as boolean,
  vacinado: l.vacinado as boolean, vermifugado: l.vermifugado as boolean,
});

export const camposAnimalParaLinha = (c: CamposAnimal & Partial<Pick<Animal, "status" | "nivel">>) => ({
  nome: c.nome, especie: c.especie, sexo: c.sexo, porte: c.porte, idade_meses: c.idadeMeses, raca: c.raca, fotos: c.fotos, energia: c.energia,
  criancas: c.criancas, caes: c.caes, gatos: c.gatos, horas_sozinho: c.horasSozinho, precisa_quintal: c.precisaQuintal, experiencia: c.experiencia,
  historia: c.historia, castrado: c.castrado, vacinado: c.vacinado, vermifugado: c.vermifugado, status: c.status, nivel: c.nivel,
});

export const larDaLinha = (l: Linha): Lar => ({
  id: l.id as string, orgId: l.org_id as string, nome: l.nome as string, bairro: l.bairro as string, cidade: l.cidade as string,
  telefone: l.telefone as string, capacidade: l.capacidade as number, aceita: l.aceita as Lar["aceita"],
  disponivelAte: paraMsOuNulo(l.disponivel_ate), ativo: l.ativo as boolean, obs: l.obs as string,
});

export const camposLarParaLinha = (c: CamposLar) => ({
  nome: c.nome, bairro: c.bairro, cidade: c.cidade, telefone: c.telefone, capacidade: c.capacidade, aceita: c.aceita,
  disponivel_ate: paraIso(c.disponivelAte), ativo: c.ativo, obs: c.obs,
});

export const solicitacaoDaLinha = (l: Linha): Solicitacao => ({
  id: l.id as string, animalId: l.animal_id as string, orgId: l.org_id as string, nome: l.nome as string, email: l.email as string,
  telefone: l.telefone as string, mensagem: l.mensagem as string, perfil: l.perfil as Perfil, etapa: l.etapa as Solicitacao["etapa"],
  criadaEm: paraMs(l.criada_em), motivo: l.motivo as string, anotacoes: l.anotacoes as string, outrosAnimais: l.outros_animais as boolean,
  privacidade: l.privacidade_versao ? { versao: l.privacidade_versao as string, em: paraMs(l.privacidade_em) } : null,
  encerradaEm: paraMsOuNulo(l.encerrada_em),
});

const pessoa = (l: Linha) => (l.pessoa_id ? { pessoaId: l.pessoa_id as string } : {});

export const movimentacaoDaLinha = (l: Linha): Movimentacao => ({
  id: l.id as string, orgId: l.org_id as string, animalId: l.animal_id as string, tipo: l.tipo as Movimentacao["tipo"],
  texto: l.texto as string, data: paraMs(l.data), ...pessoa(l),
});

export const notificacaoDaLinha = (l: Linha): Notificacao => ({
  id: l.id as string, orgId: l.org_id as string, tipo: l.tipo as Notificacao["tipo"], texto: l.texto as string, detalhe: l.detalhe as string,
  link: l.link as string, data: paraMs(l.data), lida: l.lida as boolean, ...pessoa(l),
});

export const adocaoDaLinha = (l: Linha): Adocao => ({
  id: l.id as string, orgId: l.org_id as string, animalId: l.animal_id as string, solicitacaoId: l.solicitacao_id as string,
  adotante: l.adotante as string, cidade: l.cidade as string, data: paraMs(l.data), observacoes: l.observacoes as string,
  ...(l.devolvida_em ? { devolvidaEm: paraMs(l.devolvida_em) } : {}),
});
