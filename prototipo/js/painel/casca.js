// Estrutura do painel: menu lateral, barra superior e renderização das telas.
(function (App) {
  const { html, icone, estado } = App;
  if (!estado.orgAtual()) { location.replace('entrar.html'); }

  const MENU = [
    ['Organização', [['inicio', 'Início', 'layout-dashboard'], ['animais', 'Animais', 'paw-print'], ['lares', 'Lares temporários', 'house'], ['movimentacoes', 'Movimentações', 'history']]],
    ['Conexão', [['interessados', 'Interessados', 'users'], ['adocoes', 'Adoções', 'hand-heart'], ['rede', 'Rede', 'network']]],
    ['Inteligência', [['compatibilidade', 'Compatibilidade', 'sparkles'], ['notificacoes', 'Notificações', 'bell'], ['indicadores', 'Indicadores', 'chart-column']]],
  ];

  App.telas = {};
  App.naoLidas = () => estado.meus('notificacoes').filter((n) => !n.lida).length;

  const contagens = () => ({ interessados: estado.meus('solicitacoes').filter((s) => s.etapa === 'nova').length, notificacoes: App.naoLidas() });

  const itemMenu = ([rota, rotulo, ic], ativa, numeros) => html`<li><a href="#/${rota}" ${rota === ativa && 'aria-current=page'}>${icone(ic)}${rotulo}
    ${numeros[rota] > 0 && html`<span class="conta">${numeros[rota]}<span class="so-leitor"> ${rota === 'interessados' ? 'novos' : 'não lidas'}</span></span>`}</a></li>`;

  function menuLateral(org, ativa) {
    const numeros = contagens();
    return html`<aside class="menu" id="menu"><div class="menu-topo">${App.marca('index.html')}<button class="botao-icone fechar-menu" data-acao="alternarMenu" aria-label="Fechar menu">${icone('x')}</button></div>
      <div class="ambiente" style="--cor-org:${org.cor}">${App.seloOrg(org)}<div><strong>${org.nome}</strong><small>${org.tipo === 'ong' ? 'ONG' : 'Protetor independente'}</small></div></div>
      <nav aria-label="Painel">${MENU.map(([grupo, itens]) => html`<h2>${grupo}</h2><ul>${itens.map((i) => itemMenu(i, ativa, numeros))}</ul>`)}</nav>
      <ul class="menu-pe"><li><a href="#/ajustes" ${ativa === 'ajustes' && 'aria-current=page'}>${icone('settings')}Ajustes</a></li><li><a href="index.html">${icone('external-link')}Ver vitrine pública</a></li><li><button data-acao="sair">${icone('log-out')}Sair ou trocar de conta</button></li></ul></aside>`;
  }

  const barraSuperior = (org) => html`<header class="barra">
    <button class="botao-icone abrir-menu" data-acao="alternarMenu" aria-controls="menu" aria-label="Abrir menu">${icone('menu')}</button>
    <form class="busca" role="search" data-busca-geral>${icone('search')}<input id="busca-geral" type="search" name="busca" placeholder="Buscar nos meus animais" aria-label="Buscar nos meus animais"></form>
    <a class="botao-icone sino" href="#/notificacoes" aria-label="Notificações, ${App.naoLidas()} não lidas">${icone('bell')}${App.naoLidas() > 0 && html`<span></span>`}</a>
    <a class="conta-pessoa" href="#/ajustes"><strong>${org.responsavel}</strong><small>${org.cidade}, ${org.uf}</small></a></header>`;

  // cabecalho padrão de cada tela
  App.cabecalho = (titulo, texto = '', acoes = '') => html`<header class="cabecalho"><div><h1 tabindex="-1">${titulo}</h1>${texto && html`<p class="suave">${texto}</p>`}</div>${acoes && html`<div class="acoes-linha">${acoes}</div>`}</header>`;
  App.miniatura = (animal, linha2 = App.resumoAnimal(animal), destino = `#/animais/${animal.id}`) => html`<a class="miniatura" href="${destino}">${App.foto(animal)}<span><strong>${animal.nome}</strong><small>${linha2}</small></span></a>`;

  function seletorDoFoco() {
    const el = document.activeElement;
    if (el?.id) return `#${CSS.escape(el.id)}`;
    if (!el?.dataset?.acao) return null;
    return `[data-acao="${el.dataset.acao}"]${['id', 'valor'].filter((c) => el.dataset[c]).map((c) => `[data-${c}="${CSS.escape(el.dataset[c])}"]`).join('')}`;
  }

  App.renderizar = function renderizar({ novaRota = false } = {}) {
    const org = estado.orgAtual();
    if (!org) return;
    const foco = novaRota ? null : seletorDoFoco();
    const rolagem = scrollY;
    const { tela, args, ativa } = App.resolverRota(location.hash);
    const resultado = tela(...args);
    document.querySelector('.casca').innerHTML = html`${menuLateral(org, ativa)}<div class="coluna">${barraSuperior(org)}<main id="conteudo" tabindex="-1">${resultado.corpo}</main></div>`;
    document.title = `${resultado.titulo} | ${App.MARCA}`;
    resultado.aoMontar?.(document.querySelector('#conteudo'));
    scrollTo(0, novaRota ? 0 : rolagem);
    if (novaRota) document.querySelector('main h1')?.focus({ preventScroll: true });
    else if (foco) document.querySelector(foco)?.focus({ preventScroll: true });
  };

  // Executa a ação e redesenha a tela só se ela funcionou.
  App.agir = (acao, sucesso) => {
    const saida = App.tentar(acao, sucesso);
    App.renderizar();
    return saida;
  };

  App.telaNaoEncontrada = () => ({ titulo: 'Não encontrado', corpo: App.vazio('search', 'Não encontramos este registro', 'Ele pode ter sido excluído ou pertencer a outra organização.', html`<a class="botao" href="#/inicio">Voltar ao início</a>`) });

  Object.assign(App.acoes, {
    alternarMenu: () => { const aberto = document.querySelector('.casca').classList.toggle('menu-aberto'); if (aberto) document.querySelector('.fechar-menu').focus(); else document.querySelector('.abrir-menu').focus(); },
    sair: () => { if (App.tentar(() => estado.sair()).ok) location.href = 'entrar.html'; },
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.querySelector('.menu-aberto')) App.acoes.alternarMenu(); });
  document.addEventListener('click', (e) => { if (e.target.matches('.menu-aberto')) App.acoes.alternarMenu(); });
  document.addEventListener('submit', (e) => {
    if (!e.target.matches('[data-busca-geral]')) return;
    e.preventDefault();
    App.filtrosAnimais.busca = new FormData(e.target).get('busca').trim();
    if (location.hash === '#/animais') App.renderizar(); else location.hash = '#/animais';
  });
})(globalThis.App ??= {});
