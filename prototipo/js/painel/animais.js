(function (App) {
  const { html, icone, estado } = App;
  App.filtrosAnimais = { busca: '', status: '', especie: '', nivel: '' };
  const filtros = App.filtrosAnimais;
  let modo = 'mosaico';

  App.STATUS_MANUAIS = Object.fromEntries(Object.entries(App.STATUS).filter(([s]) => s !== 'adotado'));

  App.seletorStatus = (animal, id = `status-${animal.id}`) => animal.status === 'adotado' ? App.etiquetaStatus('adotado')
    : html`<label class="so-leitor" for="${id}">Status de ${animal.nome}</label><select class="seletor-status" id="${id}" data-acao="mudarStatus" data-id="${animal.id}">${App.opcoes(App.STATUS_MANUAIS, animal.status)}</select>`;
  App.seletorNivel = (animal) => html`<label class="so-leitor" for="nivel-${animal.id}">Quem vê ${animal.nome}</label><select class="seletor-status" id="nivel-${animal.id}" data-acao="mudarNivel" data-id="${animal.id}">${App.opcoes(App.NIVEIS, animal.nivel)}</select>`;

  function numeros(animais) {
    const contar = (teste) => animais.filter(teste).length;
    const itens = [['Todos', animais.length, ''], ['Disponíveis', contar((a) => a.status === 'disponivel'), 'disponivel'], ['Reservados', contar((a) => a.status === 'reservado'), 'reservado'], ['Em tratamento', contar((a) => a.status === 'tratamento'), 'tratamento'], ['Adotados', contar((a) => a.status === 'adotado'), 'adotado']];
    return html`<div class="numeros" role="group" aria-label="Filtrar por status">${itens.map(([rotulo, n, valor]) => html`<button data-acao="filtrarStatus" data-valor="${valor || 'todos'}" aria-pressed="${String(filtros.status === valor)}"><span>${rotulo}</span><strong>${n}</strong></button>`)}</div>`;
  }

  const localDoAnimal = (a) => a.status === 'adotado' ? 'Com a família' : estado.meus('lares').find((l) => l.id === a.larId)?.nome ?? 'Sede';

  const cartao = (a) => {
    const abertas = estado.solicitacoesAbertas().filter((s) => s.animalId === a.id).length;
    return html`<article class="ficha-animal"><a class="ficha-foto" href="#/animais/${a.id}" tabindex="-1" aria-hidden="true">${App.foto(a)}</a>${App.etiquetaStatus(a.status)}
      <div><h3><a href="#/animais/${a.id}">${a.nome}</a></h3><p>${App.resumoAnimal(a)}</p>
        <ul class="ficha-dados"><li>${icone('house')}${localDoAnimal(a)}</li><li>${icone(App.NIVEIS[a.nivel].icone)}${App.NIVEIS[a.nivel].rotulo}</li><li>${icone('calendar')}Entrou ${App.tempoAtras(a.cadastradoEm)}</li></ul>
        ${abertas > 0 && html`<a class="ficha-interesse" href="#/interessados">${App.plural(abertas, 'interessado', 'interessados')}${icone('chevron-right')}</a>`}</div></article>`;
  };

  const tabela = (lista) => html`<div class="tabela"><table><thead><tr><th>Animal</th><th>Status</th><th>Quem vê</th><th>Onde está</th><th class="direita">Interessados</th><th>Entrada</th></tr></thead>
    <tbody>${lista.map((a) => html`<tr><td>${App.miniatura(a)}</td><td>${App.seletorStatus(a)}</td><td>${a.status === 'adotado' ? 'Fora da vitrine' : App.seletorNivel(a)}</td><td>${localDoAnimal(a)}</td><td class="direita num">${estado.solicitacoesAbertas().filter((s) => s.animalId === a.id).length}</td><td class="num">${App.formatarData(a.cadastradoEm)}</td></tr>`)}</tbody></table></div>`;

  function resultados() {
    const lista = App.filtrarAnimais(estado.meus('animais'), { busca: filtros.busca, status: filtros.status && [filtros.status], especie: filtros.especie && [filtros.especie], nivel: filtros.nivel && [filtros.nivel] }, estado.dados().organizacoes)
      .sort((a, b) => b.cadastradoEm - a.cadastradoEm);
    if (!lista.length) return estado.meus('animais').length
      ? App.vazio('search', 'Nenhum animal com esses filtros', 'Mude o status ou limpe a busca.', html`<button class="botao" data-acao="limparAnimais">Limpar filtros</button>`)
      : App.vazio('paw-print', 'Nenhum animal cadastrado', 'O primeiro cadastro leva poucos minutos. Você pode completar os detalhes depois.', html`<a class="botao primario" href="#/animais/novo">Cadastrar animal</a>`);
    return modo === 'mosaico' ? html`<div class="mosaico">${lista.map(cartao)}</div>` : tabela(lista);
  }

  App.telas.animais = () => ({
    titulo: 'Animais',
    corpo: html`${App.cabecalho('Animais', 'Cadastro centralizado e disponibilidade.', html`<a class="botao primario" href="#/animais/novo">${icone('plus')}Cadastrar animal</a>`)}
      ${numeros(estado.meus('animais'))}
      <div class="filtros-linha"><div class="busca">${icone('search')}<input id="busca-animais" type="search" value="${filtros.busca}" placeholder="Nome ou raça" aria-label="Buscar por nome ou raça"></div>
        <select id="f-especie" aria-label="Espécie" data-acao="filtrarAnimais" data-valor="especie">${App.opcoes(App.ESPECIES, filtros.especie, 'Todas as espécies')}</select>
        <select id="f-nivel" aria-label="Quem vê" data-acao="filtrarAnimais" data-valor="nivel">${App.opcoes(App.NIVEIS, filtros.nivel, 'Qualquer compartilhamento')}</select>
        <div class="alternador" role="group" aria-label="Modo de exibição">${[['mosaico', 'layout-grid', 'Mosaico'], ['lista', 'list', 'Lista']].map(([v, ic, r]) => html`<button data-acao="modoAnimais" data-valor="${v}" aria-pressed="${String(modo === v)}">${icone(ic)}${r}</button>`)}</div></div>
      <div id="lista-animais">${resultados()}</div>`,
    aoMontar(raiz) {
      raiz.querySelector('#busca-animais').addEventListener('input', (e) => { filtros.busca = e.target.value; raiz.querySelector('#lista-animais').innerHTML = resultados(); });
    },
  });

  Object.assign(App.acoes, {
    filtrarStatus: ({ valor }) => { filtros.status = valor === 'todos' ? '' : valor; App.renderizar(); },
    filtrarAnimais: ({ valor }, select) => { filtros[valor] = select.value; App.renderizar(); },
    limparAnimais: () => { Object.assign(filtros, { busca: '', status: '', especie: '', nivel: '' }); App.renderizar(); },
    modoAnimais: ({ valor }) => { modo = valor; App.renderizar(); },
    mudarStatus: ({ id }, select) => App.agir(() => estado.mudarStatus(id, select.value), `Status alterado para ${App.STATUS[select.value]}.`),
    mudarNivel: ({ id }, campo) => App.agir(() => estado.mudarNivel(id, campo.value), `${App.NIVEIS[campo.value].rotulo}: ${App.NIVEIS[campo.value].resumo.toLowerCase()}.`),
  });
})(globalThis.App ??= {});
