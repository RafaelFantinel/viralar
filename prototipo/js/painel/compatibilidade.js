(function (App) {
  const { html, icone, estado } = App;
  let escolhido = '';
  const paresDe = (animal) => estado.solicitacoesAbertas().filter((s) => !s.perfil.especie || s.perfil.especie === animal.especie).map((s) => ({ s, ...estado.compatibilidade(s.perfil, animal) })).sort((a, b) => b.nota - a.nota);

  // Usa todos os interessados abertos da própria organização, não só os que pediram aquele animal.
  App.telas.compatibilidade = () => {
    const animais = estado.meus('animais').filter((a) => a.status === 'disponivel').map((a) => ({ a, pares: paresDe(a) })).sort((x, y) => (y.pares[0]?.nota ?? 0) - (x.pares[0]?.nota ?? 0) || x.a.cadastradoEm - y.a.cadastradoEm);
    const cabecalho = App.cabecalho('Compatibilidade', 'Cruza seus animais disponíveis com quem procura a mesma espécie, mesmo que a pessoa tenha pedido outro animal.');
    if (!animais.length || !animais[0].pares.length) return { titulo: 'Compatibilidade', corpo: html`${cabecalho}${App.vazio('sparkles', 'Ainda não há o que cruzar', 'É preciso ter pelo menos um animal disponível e um interessado em aberto.', html`<a class="botao" href="#/animais">Ver meus animais</a>`)}` };
    const atual = animais.find((x) => x.a.id === escolhido) ?? animais[0];
    return { titulo: 'Compatibilidade', corpo: html`${cabecalho}<div class="cruzamento">
      <section class="bloco lista-cruzar"><h2>${App.plural(animais.length, 'animal disponível', 'animais disponíveis')}</h2><ul>${animais.map(({ a, pares }) => html`<li><button data-acao="cruzar" data-id="${a.id}" aria-pressed="${String(a.id === atual.a.id)}">${App.foto(a)}<span><strong>${a.nome}</strong><small>${!pares.length ? 'Ninguém procura esta espécie' : App.plural(pares.filter((p) => p.nota >= App.COMPATIBILIDADE_ALTA).length, 'combinação alta', 'combinações altas')}</small></span><span class="num">${pares.length > 0 && `${pares[0].nota}%`}</span></button></li>`)}</ul></section>
      <section class="bloco"><header><h2>Quem combina com ${atual.a.nome}</h2><a href="#/animais/${atual.a.id}">Ver ficha</a></header>
        ${!atual.pares.length && html`<p class="suave">Nenhum interessado em aberto procura esta espécie agora.</p>`}<ol class="pares">${atual.pares.map(({ s, nota, criterios, impedimentos }) => { const pedido = estado.meus('animais').find((a) => a.id === s.animalId); return html`<li><details ${nota === atual.pares[0].nota && 'open'}><summary><span><strong>${s.nome}</strong><small>${pedido.id === atual.a.id ? 'Pediu este animal' : `Pediu ${pedido.nome}`}</small></span>${impedimentos.length > 0 && App.etiqueta('Impedimento', 'vermelho', 'triangle-alert')}${App.etiquetaNota(nota)}${icone('chevron-down')}</summary><div>${App.listaCriterios(criterios)}<a class="botao" href="#/interessados/${s.id}">Abrir solicitação</a></div></details></li>`; })}</ol></section></div>` };
  };
  App.acoes.cruzar = ({ id }) => { escolhido = id; App.renderizar(); };
  App.acoes.verCompativeis = ({ id }) => { escolhido = id; location.hash = '#/compatibilidade'; };
})(globalThis.App ??= {});
