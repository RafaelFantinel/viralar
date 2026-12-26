(function (App) {
  const { html, icone, estado } = App;
  const ACEITA = { cao: 'Cães', gato: 'Gatos' };

  function prazo(lar) {
    if (!lar.disponivelAte) return 'Sem data para terminar';
    const dias = Math.ceil((lar.disponivelAte - Date.now()) / App.DIA);
    return dias < 0 ? 'Prazo encerrado' : `Até ${App.formatarData(lar.disponivelAte)}`;
  }

  function cartaoLar(lar) {
    const moradores = estado.meus('animais').filter((a) => a.larId === lar.id);
    const livres = Math.max(0, lar.capacidade - moradores.length);
    const vencendo = lar.disponivelAte && lar.disponivelAte - Date.now() < 14 * App.DIA;
    return html`<article class="lar ${!lar.ativo && 'pausado'}"><header><div><h2>${lar.nome}</h2><p>${lar.bairro}, ${lar.cidade}</p></div>${!lar.ativo ? App.etiqueta('Pausado') : livres ? App.etiqueta(App.plural(livres, 'vaga', 'vagas'), 'verde') : App.etiqueta('Lotado', 'ambar')}</header>
      <ul class="vagas" aria-label="${moradores.length} de ${lar.capacidade} vagas ocupadas">${moradores.map((a) => html`<li><a href="#/animais/${a.id}" title="${a.nome}">${App.foto(a)}<span>${a.nome}</span></a></li>`)}${Array.from({ length: livres }, () => html`<li class="livre"><span class="vaga">${icone(lar.ativo ? 'plus' : 'lock')}</span><span>${lar.ativo ? 'Livre' : 'Pausada'}</span></li>`)}</ul>
      <ul class="ficha-dados"><li>${icone('paw-print')}Recebe ${lar.aceita.map((e) => ACEITA[e].toLowerCase()).join(' e ')}</li><li class="${vencendo && 'tom-texto-ambar'}">${icone('calendar')}${prazo(lar)}</li><li>${icone('phone')}${lar.telefone}</li></ul>
      ${lar.obs && html`<p class="suave menor">${lar.obs}</p>`}
      <footer>${lar.ativo && livres > 0 && html`<button class="botao" data-acao="levarParaLar" data-id="${lar.id}">Levar animal</button>`}<button class="botao discreto" data-acao="editarLar" data-id="${lar.id}">${icone('pencil')}Editar</button></footer></article>`;
  }

  App.telas.lares = () => {
    const lares = estado.meus('lares');
    const ativos = lares.filter((l) => l.ativo);
    const animais = estado.meus('animais');
    const vagas = ativos.reduce((n, l) => n + Math.max(0, l.capacidade - App.ocupacaoDoLar(l, animais)), 0);
    const texto = lares.length ? `${App.plural(ativos.length, 'lar ativo', 'lares ativos')}, ${App.plural(vagas, 'vaga livre', 'vagas livres')}. ${App.plural(animais.filter((a) => !a.larId && a.status !== 'adotado').length, 'animal está', 'animais estão')} na sede.` : '';
    return { titulo: 'Lares temporários', corpo: html`${App.cabecalho('Lares temporários', texto, html`<button class="botao primario" data-acao="editarLar">${icone('plus')}Cadastrar lar</button>`)}
      ${lares.length ? html`<div class="lares">${lares.map(cartaoLar)}</div>` : App.vazio('house', 'Nenhum lar cadastrado', 'Registre quem pode receber animais, quantos cabem e até quando. As vagas aparecem aqui.', html`<button class="botao primario" data-acao="editarLar">Cadastrar lar</button>`)}` };
  };

  const campo = (nome, rotulo, valor, extra = '') => html`<div class="campo"><label for="${nome}">${rotulo}</label><input id="${nome}" name="${nome}" value="${valor}" required maxlength="80" ${extra}></div>`;

  Object.assign(App.acoes, {
    editarLar({ id }) {
      const lar = estado.meus('lares').find((l) => l.id === id) ?? { capacidade: 1, aceita: ['cao', 'gato'], ativo: true };
      const dataLimite = lar.disponivelAte ? new Date(lar.disponivelAte).toLocaleDateString('sv-SE') : '';
      App.abrirDialogo({ titulo: id ? `Editar lar de ${lar.nome}` : 'Cadastrar lar temporário', confirmar: id ? 'Salvar' : 'Cadastrar lar', corpo: html`<div class="grade-campos">
        ${campo('nome', 'Responsável pelo lar', lar.nome)}${campo('telefone', 'WhatsApp', lar.telefone)}${campo('bairro', 'Bairro', lar.bairro)}${campo('cidade', 'Cidade', lar.cidade ?? estado.orgAtual().cidade)}
        <div class="campo"><label for="capacidade">Quantos animais cabem</label><input id="capacidade" name="capacidade" type="number" min="1" max="50" required value="${lar.capacidade}"></div>
        <div class="campo"><label for="ate">Disponível até (opcional)</label><input id="ate" name="ate" type="date" value="${dataLimite}"></div>
        <fieldset class="campo largo"><legend>Recebe</legend><div class="fichas">${Object.entries(ACEITA).map(([v, r]) => html`<label class="ficha"><input type="checkbox" name="aceita" value="${v}" ${lar.aceita.includes(v) && 'checked'}>${r}</label>`)}</div></fieldset>
        <div class="campo largo"><label for="obs">Observações</label><textarea id="obs" name="obs" maxlength="300">${lar.obs}</textarea></div>
        <label class="opcao-linha largo"><input type="checkbox" name="ativo" ${lar.ativo && 'checked'}><span>Lar ativo, pode receber animais</span></label></div>`,
      aoConfirmar(fd) {
        const aceita = fd.getAll('aceita');
        if (!aceita.length) { App.avisar('Marque pelo menos uma espécie que o lar recebe.', 'erro'); return false; }
        const textos = Object.fromEntries(['nome', 'telefone', 'bairro', 'cidade', 'obs'].map((c) => [c, fd.get(c).trim()]));
        return App.agir(() => estado.salvarLar({ ...textos, aceita, capacidade: Number(fd.get('capacidade')), ativo: fd.has('ativo'), disponivelAte: fd.get('ate') ? new Date(`${fd.get('ate')}T23:59`).getTime() : null }, id), 'Lar salvo.').ok;
      } });
    },
    levarParaLar({ id }) {
      const lar = estado.meus('lares').find((l) => l.id === id);
      const candidatos = estado.meus('animais').filter((a) => a.status !== 'adotado' && a.larId !== id && !App.motivoParaNaoReceber(lar, a, estado.meus('animais')));
      if (!candidatos.length) { App.avisar('Nenhum animal compatível com este lar no momento.', 'erro'); return; }
      App.abrirDialogo({ titulo: `Levar para ${lar.nome}`, confirmar: 'Confirmar mudança', corpo: html`<div class="campo"><label for="animal">Animal</label><select id="animal" name="animal" required data-vazio="Escolha o animal.">${App.opcoes(Object.fromEntries(candidatos.map((a) => [a.id, `${a.nome} (${a.larId ? 'em outro lar' : 'na sede'})`])), '', 'Escolha')}</select></div>`,
        aoConfirmar: (fd) => App.agir(() => estado.moverParaLar(fd.get('animal'), id), `Mudança para o lar de ${lar.nome} registrada.`).ok });
    },
  });
})(globalThis.App ??= {});
