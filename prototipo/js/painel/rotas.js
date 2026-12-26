(function (App) {
  // [padrão, tela, item ativo no menu]
  const ROTAS = [
    [/^#\/inicio$/, 'inicio', 'inicio'], [/^#\/animais$/, 'animais', 'animais'], [/^#\/animais\/novo$/, 'formularioAnimal', 'animais'],
    [/^#\/animais\/([\w-]+)\/editar$/, 'formularioAnimal', 'animais'], [/^#\/animais\/([\w-]+)$/, 'animal', 'animais'],
    [/^#\/lares$/, 'lares', 'lares'], [/^#\/movimentacoes$/, 'movimentacoes', 'movimentacoes'],
    [/^#\/interessados$/, 'interessados', 'interessados'], [/^#\/interessados\/([\w-]+)$/, 'interessado', 'interessados'],
    [/^#\/adocoes$/, 'adocoes', 'adocoes'], [/^#\/rede$/, 'rede', 'rede'], [/^#\/compatibilidade$/, 'compatibilidade', 'compatibilidade'],
    [/^#\/notificacoes$/, 'notificacoes', 'notificacoes'], [/^#\/indicadores$/, 'indicadores', 'indicadores'], [/^#\/ajustes$/, 'ajustes', 'ajustes'],
  ];

  App.resolverRota = (hash) => {
    const endereco = hash.startsWith('#/') ? hash : '#/inicio';
    for (const [padrao, tela, ativa] of ROTAS) {
      const achado = endereco.match(padrao);
      if (achado) return { tela: App.telas[tela], args: achado.slice(1), ativa };
    }
    return { tela: App.telaNaoEncontrada, args: [], ativa: '' };
  };

  addEventListener('hashchange', () => {
    if (!location.hash.startsWith('#/') && location.hash) return;
    document.querySelector('.casca').classList.remove('menu-aberto');
    App.renderizar({ novaRota: true });
  });
  App.renderizar({ novaRota: true });
})(globalThis.App ??= {});
