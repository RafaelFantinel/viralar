// Movimentações, adoções e notificações.
(function (App) {
  const { html, icone, estado } = App;
  const TIPOS = { entrada: ['Entrada', 'plus'], status: ['Status', 'repeat'], lar: ['Lar', 'house'], compartilhamento: ['Compartilhamento', 'share-2'], adocao: ['Adoção', 'hand-heart'], devolucao: ['Devolução', 'arrow-left'], edicao: ['Edição', 'pencil'] };
  let tipoFiltrado = '';

  App.listaMovimentos = (lista, compacta = false) => lista.length ? html`<ol class="movimentos">${lista.map((m) => { const a = estado.meus('animais').find((x) => x.id === m.animalId); return html`<li><span class="quadro tom-cinza">${icone(TIPOS[m.tipo][1])}</span><div><p>${m.texto}</p><small><a href="#/animais/${m.animalId}">${a?.nome}</a>, <time>${compacta ? App.tempoAtras(m.data) : new Date(m.data).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</time></small></div></li>`; })}</ol>` : html`<p class="suave">Nenhuma movimentação ainda.</p>`;

  App.telas.movimentacoes = () => {
    const lista = estado.meus('movimentacoes').filter((m) => !tipoFiltrado || m.tipo === tipoFiltrado).sort((a, b) => b.data - a.data);
    const porDia = new Map();
    lista.forEach((m) => { const dia = App.formatarData(m.data); porDia.set(dia, [...(porDia.get(dia) ?? []), m]); });
    return { titulo: 'Movimentações', corpo: html`${App.cabecalho('Movimentações', 'Tudo o que aconteceu com cada animal, em ordem.', html`<select id="tipo-mov" aria-label="Tipo de movimentação" data-acao="filtrarMovimentos">${App.opcoes(Object.fromEntries(Object.entries(TIPOS).map(([v, [r]]) => [v, r])), tipoFiltrado, 'Todos os tipos')}</select>`)}
      ${lista.length ? html`<div class="bloco dias">${[...porDia].map(([dia, itens]) => html`<section><h2>${dia}</h2>${App.listaMovimentos(itens)}</section>`)}</div>` : App.vazio('history', 'Nada registrado', tipoFiltrado ? 'Nenhuma movimentação deste tipo.' : 'Entradas, mudanças de lar e de status aparecem aqui sozinhas.')}` };
  };

  App.telas.adocoes = () => {
    const lista = estado.meus('adocoes').sort((a, b) => b.data - a.data);
    return { titulo: 'Adoções', corpo: html`${App.cabecalho('Adoções', 'Registros concluídos pela sua organização.')}
      ${lista.length ? html`<div class="tabela"><table><thead><tr><th>Animal</th><th>Adotante</th><th>Data</th><th class="direita">Dias até a adoção</th><th>Observações</th><th><span class="so-leitor">Ações</span></th></tr></thead><tbody>${lista.map((ad) => { const a = estado.meus('animais').find((x) => x.id === ad.animalId); return html`<tr><td>${App.miniatura(a)}</td><td><strong>${ad.adotante}</strong><br><span class="suave">${ad.cidade}</span></td><td class="num">${App.formatarData(ad.data)}</td><td class="direita num">${App.diasDesde(a.cadastradoEm, ad.data)}</td><td class="texto-longo">${ad.observacoes || 'Sem observações'}</td><td>${ad.devolvidaEm ? App.etiqueta('Devolvido', 'ambar') : html`<button class="botao" data-acao="devolver" data-id="${ad.id}">Registrar devolução</button>`}</td></tr>`; })}</tbody></table></div>`
        : App.vazio('hand-heart', 'Nenhuma adoção registrada', 'Quando você aprovar um interessado, o registro fica guardado aqui.', html`<a class="botao" href="#/interessados">Ver interessados</a>`)}` };
  };

  App.telas.notificacoes = () => {
    const lista = estado.meus('notificacoes').sort((a, b) => b.data - a.data);
    return { titulo: 'Notificações', corpo: html`${App.cabecalho('Notificações', App.naoLidas() ? `${App.plural(App.naoLidas(), 'não lida', 'não lidas')}.` : 'Tudo lido.', html`${App.naoLidas() > 0 && html`<button class="botao" data-acao="lerTodas">${icone('check')}Marcar todas como lidas</button>`}<a class="botao" href="#/ajustes">${icone('settings')}Canais</a>`)}
      ${lista.length ? html`<ul class="bloco notificacoes">${lista.map((n) => html`<li class="${!n.lida && 'nova'}"><a href="${n.link}" data-acao="lerNotificacao" data-id="${n.id}"><span class="quadro tom-${n.tipo === 'rede' ? 'azul' : 'cinza'}">${icone(n.tipo === 'rede' ? 'network' : 'users')}</span><span><strong>${n.texto}</strong>${n.detalhe && html`<span class="detalhe">${n.detalhe}</span>`}<small>${App.tempoAtras(n.data)}</small></span>${!n.lida && html`<span class="etiqueta tom-ambar">Nova</span>`}</a></li>`)}</ul>` : App.vazio('bell', 'Nenhuma notificação', 'Novos interessados e ofertas de ajuda da rede chegam por aqui.')}` };
  };

  Object.assign(App.acoes, {
    filtrarMovimentos: (_, select) => { tipoFiltrado = select.value; App.renderizar(); },
    lerTodas: () => App.agir(() => estado.lerTodas()),
    lerNotificacao: ({ id }) => App.tentar(() => estado.lerNotificacao(id)),
    devolver({ id }) {
      const ad = estado.meus('adocoes').find((x) => x.id === id);
      const nome = estado.meus('animais').find((a) => a.id === ad.animalId).nome;
      App.abrirDialogo({ titulo: `Registrar devolução de ${nome}`, confirmar: 'Registrar devolução', corpo: html`<p>${nome} volta para o seu cadastro como Indisponível. Quando estiver bem, mude para Disponível e ele retorna à vitrine.</p>`, aoConfirmar: () => App.agir(() => estado.registrarDevolucao(id), `${nome} voltou para o cadastro.`).ok });
    },
  });
})(globalThis.App ??= {});
