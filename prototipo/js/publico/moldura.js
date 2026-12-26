// Cabeçalho, rodapé e card usados em todas as páginas públicas.
(function (App) {
  const { html, icone, estado } = App;
  const paginaAtual = location.pathname.split('/').pop() || 'index.html';

  const LINKS = [['index.html', 'Adotar'], ['encontrar.html', 'Encontrar meu par'], ['index.html#como-funciona', 'Como funciona'], ['index.html#para-organizacoes', 'Para ONGs e protetores']];

  App.param = (nome) => new URLSearchParams(location.search).get(nome);

  function montarTopo() {
    const org = estado.orgAtual();
    document.querySelector('.topo').innerHTML = html`<div class="limite">
      ${App.marca()}
      <button class="botao-icone abrir-menu" data-acao="alternarMenu" aria-expanded="false" aria-controls="menu" aria-label="Menu">${icone('menu')}</button>
      <nav id="menu" aria-label="Principal">
        ${LINKS.map(([href, rotulo]) => html`<a href="${href}" ${href === paginaAtual && 'aria-current=page'}>${rotulo}</a>`)}
        ${org ? html`<a class="botao" href="painel.html">${icone('layout-dashboard')}Meu painel</a>` : html`<a class="botao" href="entrar.html">Entrar</a>`}
      </nav></div>`;
  }

  function montarRodape() {
    document.querySelector('.rodape').innerHTML = html`<div class="limite">
      <div>${App.marca()}<p>Protótipo com dados fictícios. Organizações, pessoas e números são inventados; as fotos são do Unsplash.</p></div>
      <nav aria-label="Rodapé"><a href="index.html">Animais para adoção</a><a href="encontrar.html">Encontrar meu par</a><a href="cadastro.html">Cadastrar ONG ou protetor</a><a href="entrar.html">Entrar no painel</a></nav></div>`;
  }

  App.cartaoPublico = function cartaoPublico(animal, extra = '') {
    const org = estado.organizacao(animal.orgId);
    const favorito = estado.dados().favoritos.includes(animal.id);
    const espera = App.diasDesde(animal.cadastradoEm);
    return html`<article class="cartao">
      <div class="cartao-foto">${App.foto(animal)}
        ${espera > 90 && html`<span class="espera">${icone('clock')}Espera há ${Math.floor(espera / 30)} meses</span>`}
      </div>
      <button class="favorito" data-acao="favoritar" data-id="${animal.id}" aria-pressed="${String(favorito)}" aria-label="Favoritar ${animal.nome}">${icone('heart')}</button>
      <div class="cartao-texto">
        <h3><a href="animal.html?id=${animal.id}">${animal.nome}</a></h3>
        <p>${App.resumoAnimal(animal)}</p>
        <p class="suave">${animal.raca}, porte ${App.PORTES[animal.porte].toLowerCase()}</p>
        ${extra}
        <footer>${App.nomeOrg(org)}<span class="local">${icone('map-pin')}${org.cidade}</span></footer>
      </div></article>`;
  };

  App.acoes.alternarMenu = (_, botao) => {
    const aberto = document.querySelector('.topo').classList.toggle('aberto');
    botao.setAttribute('aria-expanded', String(aberto));
  };
  App.acoes.favoritar = ({ id }, botao) => {
    const { ok, resultado } = App.tentar(() => estado.alternarFavorito(id));
    if (!ok) return;
    botao.setAttribute('aria-pressed', String(resultado));
    document.dispatchEvent(new CustomEvent('favoritos'));
  };

  App.conteudo = document.querySelector('#conteudo');
  App.naoEncontrado = () => {
    App.conteudo.innerHTML = html`<div class="limite pagina">${App.vazio('paw-print', 'Este animal não está mais na vitrine', 'Ele pode ter sido adotado, reservado ou estar em tratamento. Outros ainda esperam por uma casa.', html`<a class="botao primario" href="index.html">Ver animais disponíveis</a>`)}</div>`;
  };
  montarTopo();
  montarRodape();
})(globalThis.App ??= {});
