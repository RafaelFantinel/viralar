(function (App) {
  const { html, icone, estado } = App;
  const animalDe = (s) => estado.meus('animais').find((a) => a.id === s.animalId);
  const buscar = (id) => estado.meus('solicitacoes').find((s) => s.id === id);
  let animalFiltrado = '';

  const cartao = (s) => {
    const a = animalDe(s);
    const aberta = App.ETAPAS_ABERTAS.includes(s.etapa);
    return html`<li class="solicitacao" draggable="${String(aberta)}" data-solicitacao="${s.id}">
      <div class="solicitacao-topo">${App.foto(a)}<div><a href="#/interessados/${s.id}">${s.nome}</a><small>quer adotar ${a.nome}</small></div></div>
      ${aberta && App.etiquetaNota(estado.compatibilidade(s.perfil, a).nota)}
      ${s.motivo && html`<p class="menor suave">${s.motivo}</p>`}
      <footer><span>${icone('clock')}${App.tempoAtras(s.criadaEm)}</span>${aberta && html`<label class="so-leitor" for="etapa-${s.id}">Etapa de ${s.nome}</label><select id="etapa-${s.id}" class="seletor-status" data-acao="mudarEtapa" data-id="${s.id}">${App.opcoes({ nova: 'Nova', analise: 'Em análise', visita: 'Visita', adotada: 'Registrar adoção', encerrada: 'Encerrar' }, s.etapa)}</select>`}</footer></li>`;
  };

  App.telas.interessados = () => {
    const todas = estado.meus('solicitacoes');
    const lista = todas.filter((s) => !animalFiltrado || s.animalId === animalFiltrado).sort((a, b) => b.criadaEm - a.criadaEm);
    const animais = Object.fromEntries([...new Set(todas.map((s) => s.animalId))].map((id) => { const a = estado.meus('animais').find((x) => x.id === id); return [id, a.nome]; }));
    return { titulo: 'Interessados', corpo: html`${App.cabecalho('Interessados', 'Só a sua organização vê estes dados. Arraste entre colunas ou use o seletor do cartão.', todas.length > 0 && html`<select id="filtro-animal" aria-label="Filtrar por animal" data-acao="filtrarInteressados">${App.opcoes(animais, animalFiltrado, 'Todos os animais')}</select>`)}
      ${todas.length ? html`<div class="quadro-etapas">${Object.entries(App.ETAPAS).map(([etapa, titulo]) => { const itens = lista.filter((s) => s.etapa === etapa); return html`<section data-etapa="${etapa}" aria-label="${titulo}"><h2>${titulo}<span>${itens.length}</span></h2><ul>${itens.map(cartao)}</ul>${!itens.length && html`<p class="coluna-vazia">Ninguém nesta etapa</p>`}</section>`; })}</div>`
        : App.vazio('users', 'Nenhum interessado ainda', 'Quando alguém preencher o formulário de um animal seu na vitrine, aparece aqui.', html`<a class="botao" href="#/animais">Ver meus animais</a>`)}`,
    aoMontar: ligarArraste };
  };

  function ligarArraste(raiz) {
    let arrastada = null;
    raiz.addEventListener('dragstart', (e) => { arrastada = e.target.closest?.('[data-solicitacao]')?.dataset.solicitacao ?? null; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', arrastada ?? ''); });
    raiz.querySelectorAll('[data-etapa]').forEach((coluna) => {
      coluna.addEventListener('dragover', (e) => { if (arrastada) { e.preventDefault(); coluna.classList.add('alvo'); } });
      coluna.addEventListener('dragleave', (e) => { if (!coluna.contains(e.relatedTarget)) coluna.classList.remove('alvo'); });
      coluna.addEventListener('drop', (e) => { e.preventDefault(); coluna.classList.remove('alvo'); const id = arrastada; arrastada = null; if (id && buscar(id).etapa !== coluna.dataset.etapa) mudarEtapa(id, coluna.dataset.etapa); });
    });
  }

  function mudarEtapa(id, etapa) {
    if (etapa === 'adotada') return abrirRegistro(id);
    if (etapa === 'encerrada') return abrirEncerramento(id);
    return App.agir(() => estado.moverSolicitacao(id, etapa), `${buscar(id).nome}: ${App.ETAPAS[etapa].toLowerCase()}.`);
  }

  function abrirRegistro(id) {
    const s = buscar(id);
    const a = animalDe(s);
    const hoje = new Date().toLocaleDateString('sv-SE');
    const outras = estado.solicitacoesAbertas().filter((o) => o.animalId === a.id && o.id !== id).length;
    App.abrirDialogo({ titulo: `Registrar adoção de ${a.nome}`, confirmar: 'Registrar adoção',
      corpo: html`<p><strong>${s.nome}</strong> adota ${a.nome}. O animal sai da vitrine na hora${outras > 0 && ` e ${App.plural(outras, 'outra solicitação aberta será encerrada', 'outras solicitações abertas serão encerradas')}`}.</p>
        <div class="campo"><label for="data">Data da adoção</label><input id="data" name="data" type="date" required max="${hoje}" value="${hoje}" data-vazio="Informe a data."></div>
        <div class="campo"><label for="observacoes">Observações (opcional)</label><textarea id="observacoes" name="observacoes" maxlength="400" placeholder="Ex.: retorno combinado em 30 dias"></textarea></div>
        <label class="opcao-linha"><input type="checkbox" name="termo" required><span>O termo de adoção foi assinado</span></label>`,
      aoConfirmar: (fd) => App.agir(() => estado.registrarAdocao(id, { data: new Date(`${fd.get('data')}T12:00`).getTime(), observacoes: fd.get('observacoes').trim() }), `Adoção registrada. ${a.nome} saiu da vitrine.`).ok });
  }

  function abrirEncerramento(id) {
    const s = buscar(id);
    App.abrirDialogo({ titulo: `Encerrar solicitação de ${s.nome}`, confirmar: 'Encerrar solicitação', corpo: html`<p>${animalDe(s).nome} continua disponível para outras pessoas.</p><fieldset class="campo"><legend>Motivo</legend><div class="opcoes-lar">${App.MOTIVOS_ENCERRAMENTO.map((m, i) => html`<label class="opcao-nivel"><input type="radio" name="motivo" value="${m}" ${i === 0 && 'checked'}><span>${m}</span></label>`)}</div></fieldset>`,
      aoConfirmar: (fd) => App.agir(() => estado.encerrar(id, fd.get('motivo')), 'Solicitação encerrada.').ok });
  }

  const respostas = (p) => [['Moradia', App.MORADIAS[p.moradia]], ['Animal sozinho', p.horasSozinho > 8 ? 'Mais de 8 h por dia' : `Até ${p.horasSozinho} h por dia`], ['Ritmo da casa', { 1: 'Calmo', 2: 'Moderado', 3: 'Agitado' }[p.energia]], ['Experiência', App.EXPERIENCIAS[p.experiencia]],
    ['Já vivem na casa', [p.criancas && 'crianças', p.caes && 'cães', p.gatos && 'gatos'].filter(Boolean).join(', ') || 'só adultos'], ['Cidade', p.cidade]];

  function decisao(s) {
    if (s.etapa === 'adotada') return html`<p class="tudo-certo">${icone('circle-check')}Adoção registrada</p>`;
    if (s.etapa === 'encerrada') return html`<p>${s.motivo}</p>${animalDe(s).status !== 'adotado' && html`<button class="botao bloco" data-acao="reabrir" data-id="${s.id}">Reabrir análise</button>`}`;
    const proxima = { nova: ['analise', 'Começar análise'], analise: ['visita', 'Marcar visita'], visita: ['adotada', 'Registrar adoção'] }[s.etapa];
    return html`<button class="botao primario bloco" data-acao="avancar" data-id="${s.id}" data-valor="${proxima[0]}">${proxima[1]}</button>
      ${s.etapa !== 'visita' && html`<button class="botao bloco" data-acao="avancar" data-id="${s.id}" data-valor="adotada">Aprovar e registrar adoção</button>`}
      <button class="botao discreto texto-perigo bloco" data-acao="avancar" data-id="${s.id}" data-valor="encerrada">Não aprovar</button>`;
  }

  const trilha = (etapa) => { const ordem = ['nova', 'analise', 'visita', 'adotada']; const atual = ordem.indexOf(etapa); return html`<ol class="trilha">${ordem.map((e, i) => html`<li class="${i < atual ? 'feita' : ''}" ${i === atual && 'aria-current=step'}>${{ nova: 'Recebida', analise: 'Em análise', visita: 'Visita', adotada: 'Adoção' }[e]}</li>`)}</ol>`; };

  App.telas.interessado = (id) => {
    const s = buscar(id);
    if (!s) return App.telaNaoEncontrada();
    const a = animalDe(s);
    const c = estado.compatibilidade(s.perfil, a);
    return { titulo: s.nome, corpo: html`<a class="voltar" href="#/interessados">${icone('arrow-left')}Interessados</a>
      ${App.cabecalho(s.nome, `Quer adotar ${a.nome}. Chegou ${App.tempoAtras(s.criadaEm)}.`)}${s.etapa !== 'encerrada' ? trilha(s.etapa) : html`<p class="encerrada">${App.etiqueta('Encerrada')}</p>`}
      <div class="ficha-corpo"><div class="pilha">
        <section class="bloco"><header><h2>Compatibilidade com ${a.nome}</h2>${App.etiquetaNota(c.nota)}</header>${c.impedimentos.length > 0 && html`<p class="alerta">${icone('triangle-alert')}Há um impedimento de convivência. A nota fica limitada até isso ser resolvido.</p>`}${App.listaCriterios([...c.criterios].sort((x, y) => x.nota - y.nota))}<p class="menor suave">A nota ordena e explica. A decisão é da sua equipe.</p></section>
        <section class="bloco"><h2>Respostas do formulário</h2>${s.mensagem && html`<blockquote>${s.mensagem}</blockquote>`}<dl class="dados">${respostas(s.perfil).map(([t, v]) => html`<div><dt>${t}</dt><dd>${v}</dd></div>`)}</dl></section>
        <section class="bloco"><form id="form-anotacoes"><div class="campo"><label for="anotacoes">Anotações da equipe</label><textarea id="anotacoes" name="anotacoes" maxlength="1000" placeholder="Só a sua organização lê">${s.anotacoes}</textarea></div><button class="botao">Salvar anotações</button></form></section></div>
      <aside class="pilha"><section class="bloco"><h2>Decisão</h2>${decisao(s)}</section><section class="bloco"><h2>Contato</h2><ul class="ficha-dados"><li>${icone('phone')}<a href="tel:${s.telefone.replace(/[^\d+]/g, '')}">${s.telefone}</a></li><li>${icone('mail')}<a href="mailto:${encodeURIComponent(s.email).replace('%40', '@')}">${s.email}</a></li></ul></section><section class="bloco"><h2>Animal</h2>${App.miniatura(a)}${App.etiquetaStatus(a.status)}</section></aside></div>`,
    aoMontar: (raiz) => raiz.querySelector('#form-anotacoes').addEventListener('submit', (e) => { e.preventDefault(); App.agir(() => estado.anotar(id, new FormData(e.target).get('anotacoes').trim()), 'Anotações salvas.'); }) };
  };

  Object.assign(App.acoes, {
    // O seletor volta ao valor real; se a mudança for confirmada, a tela é redesenhada.
    mudarEtapa: ({ id }, select) => { const etapa = select.value; select.value = buscar(id).etapa; mudarEtapa(id, etapa); },
    avancar: ({ id, valor }) => mudarEtapa(id, valor),
    reabrir: ({ id }) => mudarEtapa(id, 'analise'),
    filtrarInteressados: (_, select) => { animalFiltrado = select.value; App.renderizar(); },
  });
})(globalThis.App ??= {});
