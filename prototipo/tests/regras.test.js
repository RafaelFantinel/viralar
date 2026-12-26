const test = require('node:test');
const assert = require('node:assert/strict');
require('../js/dados.js');
require('../js/dominio.js');
require('../js/estado.js');
const { App } = globalThis;

function memoria({ cheia = false } = {}) {
  const mapa = new Map();
  return { cheia, getItem: (k) => mapa.get(k) ?? null, setItem(k, v) { if (this.cheia) throw new Error('QuotaExceeded'); mapa.set(k, v); } };
}
const novoEstado = (orgId, armazenamento = memoria()) => {
  const estado = App.criarEstado(armazenamento);
  if (orgId) estado.entrar(orgId);
  return estado;
};
const perfilBase = { especie: 'cao', porte: '', moradia: 'casa_quintal', horasSozinho: 4, criancas: false, caes: false, gatos: false, energia: 2, experiencia: 2, cidade: 'Campinas' };
const interesse = (email = 'ana@email.example', perfil = perfilBase) => ({ nome: 'Ana', email, telefone: '1', mensagem: '', perfil });

test('should_show_35_animals_when_three_orgs_share_15_8_and_12', () => {
  const contagem = novoEstado().vitrine().reduce((g, a) => ({ ...g, [a.orgId]: [...(g[a.orgId] ?? []), a] }), {});
  assert.deepEqual([contagem.focinho.length, contagem.dora.length, contagem.caio.length], [15, 8, 12]);
});

test('should_hide_private_animal_when_viewer_is_another_org', () => {
  const estado = novoEstado('dora');
  assert.equal(estado.animalVisivel('a48', 'dora'), undefined);
});

test('should_show_network_animal_only_when_viewer_is_logged_org', () => {
  const estado = novoEstado('dora');
  assert.deepEqual([Boolean(estado.animalVisivel('a60', 'dora')), Boolean(estado.animalVisivel('a60', null))], [true, false]);
});

test('should_reject_change_when_animal_belongs_to_another_org', () => {
  assert.throws(() => novoEstado('dora').mudarStatus('a21', 'reservado'), App.ErroDeUso);
});

test('should_reject_reading_requests_change_when_request_belongs_to_another_org', () => {
  assert.throws(() => novoEstado('dora').registrarAdocao('s1', { data: 1, observacoes: '' }), App.ErroDeUso);
});

test('should_list_only_own_requests_when_org_is_logged', () => {
  assert.ok(novoEstado('dora').meus('solicitacoes').every((s) => s.orgId === 'dora'));
});

test('should_deliver_interest_only_to_owner_when_public_form_is_sent', () => {
  const estado = novoEstado();
  const id = estado.enviarInteresse('a40', interesse());
  assert.equal(estado.dados().solicitacoes.find((s) => s.id === id).orgId, 'caio');
});

test('should_reject_duplicate_interest_when_same_email_has_open_request', () => {
  const estado = novoEstado();
  estado.enviarInteresse('a40', interesse());
  assert.throws(() => estado.enviarInteresse('a40', interesse('ANA@email.example ')), /já enviou/);
});

test('should_reject_interest_when_animal_is_not_in_showcase', () => {
  assert.throws(() => novoEstado().enviarInteresse('a48', interesse()), /não está mais disponível/);
});

test('should_remove_animal_from_showcase_when_adoption_is_registered', () => {
  const estado = novoEstado('focinho');
  estado.registrarAdocao('s4', { data: Date.now(), observacoes: '' });
  assert.equal(estado.vitrine().some((a) => a.id === 'a65'), false);
});

test('should_close_other_requests_when_adoption_is_registered', () => {
  const estado = novoEstado('focinho');
  estado.registrarAdocao('s4', { data: Date.now(), observacoes: '' });
  assert.equal(estado.dados().solicitacoes.find((s) => s.id === 's5').etapa, 'encerrada');
});

test('should_keep_animal_available_when_request_is_closed', () => {
  const estado = novoEstado('focinho');
  estado.encerrar('s1', 'Interessado desistiu');
  assert.ok(estado.vitrine().some((a) => a.id === 'a21'));
});

test('should_reject_foster_home_when_it_is_full', () => {
  const estado = novoEstado('focinho');
  assert.throws(() => estado.moverParaLar('a21', 'l1'), /sem vaga/);
});

test('should_reject_foster_home_when_species_is_not_accepted', () => {
  assert.throws(() => novoEstado('focinho').moverParaLar('a21', 'l3'), /não recebe cães/);
});

test('should_cap_score_when_animal_cannot_live_with_children', () => {
  const animal = novoEstado().dados().animais.find((a) => a.id === 'a43');
  const { nota } = App.calcularCompatibilidade({ ...perfilBase, criancas: true, energia: 3 }, animal, 'Campinas');
  assert.ok(nota <= 35);
});

test('should_score_100_when_every_criterion_matches', () => {
  const animal = novoEstado().dados().animais.find((a) => a.id === 'a35');
  assert.equal(App.calcularCompatibilidade(perfilBase, animal, 'Campinas').nota, 100);
});

test('should_ignore_accents_when_searching', () => {
  const { animais, organizacoes } = novoEstado().dados();
  assert.deepEqual(App.filtrarAnimais(animais, { busca: 'perola' }, organizacoes).map((a) => a.nome), ['Pérola']);
});

test('should_keep_previous_state_when_storage_is_full', () => {
  const armazenamento = memoria();
  const estado = novoEstado('focinho', armazenamento);
  armazenamento.cheia = true;
  assert.throws(() => estado.mudarStatus('a21', 'reservado'), /espaço/);
  assert.equal(estado.dados().animais.find((a) => a.id === 'a21').status, 'disponivel');
});

test('should_count_new_adoption_in_current_month_when_registered', () => {
  const estado = novoEstado('focinho');
  const antes = estado.indicadores().adocoesNoPeriodo;
  estado.registrarAdocao('s4', { data: Date.now(), observacoes: '' });
  assert.equal(estado.indicadores().adocoesNoPeriodo, antes + 1);
});

test('should_compute_indicators_when_org_is_new_and_empty', () => {
  const estado = novoEstado();
  estado.cadastrarOrganizacao({ nome: 'Nova', tipo: 'ong', cidade: 'Itu', email: 'nova@x.example', nivelPadrao: 'vitrine' });
  assert.equal(estado.indicadores().series.at(-1).valores.length, 6);
});
