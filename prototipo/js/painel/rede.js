(function (App) {
  const { html, icone, estado } = App;
  const TIPOS_AJUDA = { 'ofereceu lar temporário para': 'Tenho um lar temporário', 'tem um interessado para': 'Conheço alguém que quer adotar', 'quer ajudar na divulgação de': 'Posso divulgar', 'perguntou sobre': 'Quero tirar uma dúvida' };
  const filtros = { org: '', nivel: '' };

  function organizacoes() {
    const { organizacoes: lista, animais } = estado.dados();
    const atual = estado.orgAtual();
    const vitrine = estado.vitrine();
    return html`<section class="bloco"><header><h2>${vitrine.length} animais na vitrine integrada</h2><a href="index.html">Abrir vitrine</a></header>
      <div class="faixa-status" aria-hidden="true">${lista.map((o) => { const n = vitrine.filter((a) => a.orgId === o.id).length; return n > 0 && html`<span style="flex-grow:${n};background:${o.cor}"></span>`; })}</div>
      <ul class="orgs-rede">${lista.map((o) => { const soRede = animais.filter((a) => a.orgId === o.id && a.nivel === 'rede' && a.status !== 'adotado').length; return html`<li>${App.seloOrg(o)}<div><strong>${o.nome}${o.id === atual.id && ' (você)'}</strong><small>${o.cidade}, ${o.uf}</small></div><p><strong class="num">${vitrine.filter((a) => a.orgId === o.id).length}</strong> na vitrine${soRede > 0 && `, ${soRede} só na rede`}</p></li>`; })}</ul></section>`;
  }

  App.telas.rede = () => {
    const disponiveis = estado.animaisDaRede();
    const parceiras = Object.fromEntries(estado.dados().organizacoes.filter((o) => o.id !== estado.orgAtual().id).map((o) => [o.id, o.nome]));
    // Quem está só na rede vem primeiro: são os casos em que um parceiro pode ajudar.
    const lista = App.filtrarAnimais(disponiveis, { org: filtros.org && [filtros.org], nivel: filtros.nivel && [filtros.nivel] }, estado.dados().organizacoes).sort((a, b) => (a.nivel === 'rede' ? 0 : 1) - (b.nivel === 'rede' ? 0 : 1) || a.cadastradoEm - b.cadastradoEm);
    return { titulo: 'Rede', corpo: html`${App.cabecalho('Rede', 'O que as outras organizações escolheram compartilhar com você. Interessados e lares delas não aparecem.')}${organizacoes()}
      <div class="filtros-linha"><h2>${App.plural(lista.length, 'animal de parceiros', 'animais de parceiros')}</h2><select id="rede-org" aria-label="Organização" data-acao="filtrarRede" data-valor="org">${App.opcoes(parceiras, filtros.org, 'Todas as parceiras')}</select><select id="rede-nivel" aria-label="Compartilhamento" data-acao="filtrarRede" data-valor="nivel">${App.opcoes({ rede: 'Só na rede', vitrine: 'Na vitrine' }, filtros.nivel, 'Rede e vitrine')}</select></div>
      ${lista.length ? html`<div class="mosaico">${lista.map((a) => html`<article class="ficha-animal"><a class="ficha-foto" href="#/animais/${a.id}" tabindex="-1" aria-hidden="true">${App.foto(a)}</a>${a.nivel === 'rede' ? App.etiqueta('Só na rede', 'azul', 'network') : App.etiquetaStatus(a.status)}<div><h3><a href="#/animais/${a.id}">${a.nome}</a></h3><p>${App.resumoAnimal(a)}</p><p class="menor">${App.nomeOrg(estado.organizacao(a.orgId))}</p><button class="botao bloco" data-acao="oferecerAjuda" data-id="${a.id}">Oferecer ajuda</button></div></article>`)}</div>` : App.vazio('network', 'Nada compartilhado com esses filtros', 'Tente ver todas as parceiras.')}` };
  };

  App.acoes.filtrarRede = ({ valor }, select) => { filtros[valor] = select.value; App.renderizar(); };
  App.acoes.oferecerAjuda = ({ id }) => {
    const a = estado.animalVisivel(id, estado.orgAtual().id);
    if (!a) { App.renderizar(); return; }
    const org = estado.organizacao(a.orgId);
    App.abrirDialogo({ titulo: `Ajudar ${a.nome}`, confirmar: 'Enviar mensagem', corpo: html`<p>${org.nome} recebe uma notificação e responde pelo contato da sua organização.</p>
      <div class="campo"><label for="tipo">Como você pode ajudar</label><select id="tipo" name="tipo">${App.opcoes(TIPOS_AJUDA)}</select></div><div class="campo"><label for="mensagem">Mensagem</label><textarea id="mensagem" name="mensagem" required minlength="5" maxlength="400" data-vazio="Escreva uma mensagem curta."></textarea></div>`,
      aoConfirmar: (fd) => App.agir(() => estado.oferecerAjuda(id, fd.get('tipo'), fd.get('mensagem').trim()), `Mensagem enviada para ${org.nome}.`).ok });
  };
})(globalThis.App ??= {});
