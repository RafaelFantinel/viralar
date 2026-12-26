(function (App) {
  const { html, icone, estado } = App;
  const CANAIS = [['painel', 'No painel', 'Sempre ativo', 'bell'], ['email', 'E-mail', 'Um aviso por interessado', 'mail'], ['whatsapp', 'WhatsApp', 'Para o número da organização', 'message-circle']];

  App.telas.ajustes = () => {
    const org = estado.orgAtual();
    const campo = (nome, rotulo, extra = '') => html`<div class="campo"><label for="${nome}">${rotulo}</label><input id="${nome}" name="${nome}" value="${org[nome]}" required maxlength="120" ${extra}></div>`;
    return { titulo: 'Ajustes', corpo: html`${App.cabecalho('Ajustes', 'Dados que aparecem na vitrine e preferências do seu ambiente.')}
      <form id="form-ajustes" class="pilha formulario-animal" novalidate>
        <section class="bloco"><h2>Organização</h2><div class="grade-campos">${campo('nome', 'Nome na vitrine')}${campo('responsavel', 'Pessoa responsável')}${campo('cidade', 'Cidade')}${campo('telefone', 'WhatsApp')}<div class="campo largo"><label for="sobre">Sobre</label><textarea id="sobre" name="sobre" maxlength="300">${org.sobre}</textarea></div></div></section>
        <section class="bloco"><h2>Compartilhamento padrão</h2><p class="suave">Vale para novos cadastros. Os animais atuais não mudam.</p><div class="niveis em-linha">${Object.entries(App.NIVEIS).map(([v, n]) => html`<label class="opcao-nivel"><input type="radio" name="nivelPadrao" value="${v}" ${org.nivelPadrao === v && 'checked'}>${icone(n.icone)}<span><strong>${n.rotulo}</strong><small>${n.resumo}</small></span></label>`)}</div></section>
        <section class="bloco"><h2>Canais de notificação</h2><p class="suave">No protótipo só o painel funciona. As outras escolhas ficam salvas para a integração.</p><div class="niveis em-linha">${CANAIS.map(([v, r, d, ic]) => html`<label class="opcao-nivel"><input type="checkbox" name="${v}" ${(org.canais[v] || v === 'painel') && 'checked'} ${v === 'painel' && 'disabled'}>${icone(ic)}<span><strong>${r}</strong><small>${d}</small></span></label>`)}</div></section>
        <div class="barra-salvar"><button class="botao primario">Salvar ajustes</button></div></form>
      <section class="bloco recomecar"><div><h2>Recomeçar demonstração</h2><p class="suave">Apaga tudo o que foi feito neste navegador e volta aos dados iniciais.</p></div><button class="botao texto-perigo" data-acao="recomecar">Recomeçar</button></section>`,
    aoMontar: (raiz) => raiz.querySelector('#form-ajustes').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!App.validar(e.target)) return;
      const fd = new FormData(e.target);
      const textos = Object.fromEntries(['nome', 'responsavel', 'cidade', 'telefone', 'sobre'].map((c) => [c, fd.get(c).trim()]));
      App.agir(() => estado.salvarOrganizacao({ ...textos, nivelPadrao: fd.get('nivelPadrao'), canais: { painel: true, email: fd.has('email'), whatsapp: fd.has('whatsapp') } }), 'Ajustes salvos.');
    }) };
  };

  App.acoes.recomecar = () => App.abrirDialogo({ titulo: 'Recomeçar a demonstração?', perigo: true, confirmar: 'Apagar e recomeçar', corpo: html`<p>Cadastros, fotos e solicitações criados neste navegador serão perdidos.</p>`,
    aoConfirmar: () => { const { ok } = App.tentar(() => estado.recomecar()); if (ok) location.href = 'entrar.html'; return ok; } });
})(globalThis.App ??= {});
