(function (App) {
  const { html, icone, estado } = App;
  const POR_PAGINA = 12;
  const CHAVES = ['especie', 'porte', 'idade', 'sexo', 'cidade', 'org', 'convivio'];
  const ORDENACOES = { espera: 'Quem espera há mais tempo', recentes: 'Chegaram agora', nome: 'Nome (A a Z)' };

  const { organizacoes } = estado.dados();
  const naVitrine = estado.vitrine();
  const orgsAtivas = organizacoes.filter((o) => naVitrine.some((a) => a.orgId === o.id));
  const cidades = [...new Set(orgsAtivas.map((o) => o.cidade))].sort();
  const parametros = new URLSearchParams(location.search);

  const filtros = { busca: parametros.get('busca') ?? '', ...Object.fromEntries(CHAVES.map((c) => [c, parametros.getAll(c)])) };
  let ordem = ORDENACOES[parametros.get('ordem')] ? parametros.get('ordem') : 'recentes';
  let soFavoritos = parametros.has('favoritos');
  let limite = POR_PAGINA;

  const paraMapa = (lista) => Object.fromEntries(lista.map((v) => [v, v]));
  const GRUPOS = [
    ['especie', 'Espécie', { cao: 'Cães', gato: 'Gatos' }], ['porte', 'Porte', App.PORTES], ['idade', 'Idade', App.FAIXAS_IDADE],
    ['cidade', 'Localização', paraMapa(cidades)], ['sexo', 'Sexo', App.SEXOS],
    ['convivio', 'Convive bem com', { criancas: 'Crianças', caes: 'Outros cães', gatos: 'Gatos' }],
  ];

  const hero = () => html`<section class="hero">
    <div class="hero-texto">
      <h1>${App.plural(naVitrine.length, 'animal', 'animais')} de ${App.plural(orgsAtivas.length, 'organização', 'organizações')} em uma vitrine só</h1>
      <p>ONGs e protetores independentes da região divulgam juntos. Você procura em um lugar e fala direto com quem cuida do animal.</p>
      <form class="hero-busca" role="search" data-busca>
        <div class="busca">${icone('search')}<input type="search" name="busca" value="${filtros.busca}" placeholder="Nome, raça ou cidade" aria-label="Buscar por nome, raça ou cidade"></div>
        <button class="botao primario">Buscar</button>
      </form>
      <a class="hero-link" href="encontrar.html">${icone('sparkles')}Prefere que a gente sugira? Conte sua rotina</a>
    </div>
    <img src="assets/hero.jpg" alt="Três filhotes sem raça definida sentados em uma rua de terra" width="1400" height="900" fetchpriority="high">
  </section>`;

  const barraDaRede = () => html`<section class="rede" aria-label="Animais por organização">
    <p class="rede-total"><strong>${naVitrine.length}</strong> disponíveis na rede</p>
    <div class="rede-orgs">${orgsAtivas.map((org) => {
      const total = naVitrine.filter((a) => a.orgId === org.id).length;
      return html`<button data-acao="filtrarOrg" data-id="${org.id}" aria-pressed="${String(filtros.org.includes(org.id))}" style="--cor-org:${org.cor};flex-grow:${total}">
        <span class="rede-faixa"></span><strong>${total}</strong><span class="rede-nome">${org.nome}<small>${org.cidade}</small></span></button>`;
    })}</div></section>`;

  const painelFiltros = () => html`<form class="filtros" id="filtros" aria-label="Filtros">
    <header><h2>${icone('sliders-horizontal')}Filtros</h2><button type="button" class="botao-limpar" data-acao="limparFiltros">Limpar</button></header>
    ${GRUPOS.map(([chave, titulo, itens]) => html`<fieldset><legend>${titulo}</legend>${Object.entries(itens).map(([valor, rotulo]) =>
      html`<label><input type="checkbox" name="${chave}" value="${valor}" ${filtros[chave].includes(valor) && 'checked'}>${rotulo}</label>`)}</fieldset>`)}
  </form>`;

  const comoFunciona = () => html`<section class="como limite" id="como-funciona">
    <h2>Da vitrine até a sua casa</h2>
    <ol>
      <li><h3>Você escolhe e conta como vive</h3><p>O formulário pergunta sobre moradia, rotina e quem já mora com você.</p></li>
      <li><h3>Só quem cuida do animal recebe</h3><p>Seus dados vão para a organização responsável por ele. As outras participantes da rede não têm acesso.</p></li>
      <li><h3>A organização conversa e marca a visita</h3><p>Se der certo, a adoção é registrada e o animal sai da vitrine. Se não der, a solicitação é encerrada e ele continua disponível.</p></li>
    </ol></section>
    <section class="chamada" id="para-organizacoes"><div class="limite"><div>
      <h2>Você resgata? Sua gestão continua sendo só sua.</h2>
      <p>Cada ONG ou protetor tem um ambiente próprio, com animais, lares temporários e interessados. Para cada animal, você decide quem enxerga:</p>
      <ul>${Object.values(App.NIVEIS).map((n) => html`<li>${icone(n.icone)}<span><strong>${n.rotulo}</strong> ${n.resumo}</span></li>`)}</ul>
      <a class="botao primario" href="cadastro.html">Criar ambiente da organização</a></div>
      <img src="assets/animais/16.jpg" alt="Gata recebendo carinho no queixo" width="800" height="800" loading="lazy">
    </div></section>`;

  App.conteudo.innerHTML = html`${hero()}<div class="limite">${barraDaRede()}
    <div class="vitrine" id="vitrine">
      <button class="botao abrir-filtros" data-acao="alternarFiltros" aria-expanded="false" aria-controls="filtros">${icone('sliders-horizontal')}Filtros<span class="contagem-filtros"></span></button>
      ${painelFiltros()}
      <section aria-label="Animais disponíveis"><header class="vitrine-topo"><div><h2>Animais para adoção</h2><p class="suave" id="contagem" role="status"></p></div>
        <div class="vitrine-ordem"><button class="botao" data-acao="verFavoritos" aria-pressed="${String(soFavoritos)}">${icone('heart')}Favoritos</button>
        <label class="so-leitor" for="ordem">Ordenar por</label><select id="ordem" data-acao="ordenar">${App.opcoes(ORDENACOES, ordem)}</select></div></header>
        <div id="grade"></div></section>
    </div></div>${comoFunciona()}`;

  const COMPARADORES = { espera: (a, b) => a.cadastradoEm - b.cadastradoEm, recentes: (a, b) => b.cadastradoEm - a.cadastradoEm, nome: (a, b) => a.nome.localeCompare(b.nome, 'pt-BR') };

  function atualizarEndereco() {
    const novos = new URLSearchParams();
    if (filtros.busca) novos.set('busca', filtros.busca);
    CHAVES.forEach((c) => filtros[c].forEach((v) => novos.append(c, v)));
    if (ordem !== 'recentes') novos.set('ordem', ordem);
    if (soFavoritos) novos.set('favoritos', '1');
    try { history.replaceState(null, '', `${location.pathname}${novos.size ? `?${novos}` : ''}${location.hash}`); } catch { /* alguns navegadores bloqueiam em file:// */ }
  }

  function atualizarGrade() {
    const { favoritos } = estado.dados();
    const achados = App.filtrarAnimais(naVitrine, filtros, organizacoes).filter((a) => !soFavoritos || favoritos.includes(a.id)).sort(COMPARADORES[ordem]);
    const ativos = CHAVES.reduce((n, c) => n + filtros[c].length, 0);
    document.querySelector('#contagem').textContent = `${App.plural(achados.length, 'animal encontrado', 'animais encontrados')}${filtros.busca ? ` para “${filtros.busca}”` : ''}`;
    document.querySelector('.contagem-filtros').textContent = ativos ? ` (${ativos})` : '';
    document.querySelector('.botao-limpar').hidden = !ativos && !filtros.busca && !soFavoritos;
    const semResultado = soFavoritos && !favoritos.length
      ? App.vazio('heart', 'Nenhum favorito ainda', 'Toque no coração de um animal para guardar aqui e comparar com calma.', html`<button class="botao" data-acao="limparFiltros">Ver todos os animais</button>`)
      : App.vazio('search', 'Nenhum animal com esses filtros', 'Tente tirar um filtro. Cidades vizinhas também costumam valer a viagem.', html`<button class="botao" data-acao="limparFiltros">Limpar filtros</button>`);
    document.querySelector('#grade').innerHTML = achados.length
      ? html`<div class="grade">${achados.slice(0, limite).map((a) => App.cartaoPublico(a))}</div>
        ${achados.length > limite && html`<button class="botao mostrar-mais" data-acao="mostrarMais">Mostrar mais ${Math.min(POR_PAGINA, achados.length - limite)} de ${achados.length - limite}</button>`}`
      : semResultado;
    atualizarEndereco();
  }

  const reiniciar = () => { limite = POR_PAGINA; atualizarGrade(); };

  Object.assign(App.acoes, {
    filtrarOrg({ id }, botao) {
      filtros.org = filtros.org.includes(id) ? filtros.org.filter((o) => o !== id) : [...filtros.org, id];
      botao.setAttribute('aria-pressed', String(filtros.org.includes(id)));
      reiniciar();
    },
    limparFiltros() {
      CHAVES.forEach((c) => { filtros[c] = []; });
      filtros.busca = '';
      soFavoritos = false;
      document.querySelectorAll('.filtros input').forEach((i) => { i.checked = false; });
      document.querySelectorAll('.rede button, [data-acao=verFavoritos]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      document.querySelector('[name=busca]').value = '';
      reiniciar();
    },
    mostrarMais() {
      const primeiroNovo = limite;
      limite += POR_PAGINA;
      atualizarGrade();
      document.querySelectorAll('#grade h3 a')[primeiroNovo]?.focus();
    },
    ordenar: (_, select) => { ordem = select.value; reiniciar(); },
    verFavoritos(_, botao) { soFavoritos = !soFavoritos; botao.setAttribute('aria-pressed', String(soFavoritos)); reiniciar(); },
    alternarFiltros(_, botao) { botao.setAttribute('aria-expanded', String(document.querySelector('.filtros').classList.toggle('aberto'))); },
  });

  document.querySelector('.filtros').addEventListener('change', (e) => {
    filtros[e.target.name] = [...e.currentTarget.querySelectorAll(`[name=${e.target.name}]:checked`)].map((i) => i.value);
    reiniciar();
  });
  document.querySelector('[data-busca]').addEventListener('submit', (e) => {
    e.preventDefault();
    filtros.busca = new FormData(e.target).get('busca').trim();
    reiniciar();
    document.querySelector('#vitrine').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  document.addEventListener('favoritos', () => { if (soFavoritos) atualizarGrade(); });
  atualizarGrade();
  if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
})(globalThis.App ??= {});
