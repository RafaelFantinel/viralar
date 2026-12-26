(function (App) {
  const { html, icone, estado } = App;
  const DIAS_LAR_VENCENDO = 14;
  const DIAS_ESPERA_LONGA = 90;

  function pendencias() {
    const animais = estado.meus('animais');
    const lista = [];
    const semResposta = estado.meus('solicitacoes').filter((s) => s.etapa === 'nova');
    if (semResposta.length) lista.push(['users', 'vermelho', App.plural(semResposta.length, 'interessado aguarda', 'interessados aguardam') + ' a primeira resposta', `Mais antigo chegou ${App.tempoAtras(Math.min(...semResposta.map((s) => s.criadaEm)))}`, '#/interessados', 'Analisar']);
    estado.meus('lares').filter((l) => l.ativo && l.disponivelAte && l.disponivelAte - Date.now() < DIAS_LAR_VENCENDO * App.DIA && App.ocupacaoDoLar(l, animais)).forEach((l) => {
      const dias = Math.max(0, Math.ceil((l.disponivelAte - Date.now()) / App.DIA));
      lista.push(['house', 'ambar', `Lar de ${l.nome} termina em ${App.plural(dias, 'dia', 'dias')}`, `${App.plural(App.ocupacaoDoLar(l, animais), 'animal precisa', 'animais precisam')} de outro lugar`, '#/lares', 'Realocar']);
    });
    const esquecidos = animais.filter((a) => App.estaNaVitrine(a) && App.diasDesde(a.cadastradoEm) > DIAS_ESPERA_LONGA && !estado.solicitacoesAbertas().some((s) => s.animalId === a.id));
    if (esquecidos.length) lista.push(['clock', 'azul', `${App.plural(esquecidos.length, 'animal espera', 'animais esperam')} há mais de ${DIAS_ESPERA_LONGA} dias sem interessados`, esquecidos.map((a) => a.nome).join(', '), '#/compatibilidade', 'Ver compatíveis']);
    return lista;
  }

  const listaPendencias = (itens) => itens.length ? html`<ul class="pendencias">${itens.map(([ic, tom, titulo, texto, href, acao]) => html`<li><span class="quadro tom-${tom}">${icone(ic)}</span><div><strong>${titulo}</strong><p>${texto}</p></div><a class="botao" href="${href}">${acao}</a></li>`)}</ul>`
    : html`<p class="tudo-certo">${icone('circle-check')}Nada pendente por aqui.</p>`;

  function situacao(animais) {
    const cores = { disponivel: 'verde', reservado: 'azul', tratamento: 'ambar', indisponivel: 'cinza' };
    const noAbrigo = animais.filter((a) => a.status !== 'adotado');
    return html`<section class="bloco"><h2>${App.plural(noAbrigo.length, 'animal', 'animais')} sob cuidado</h2>
      <div class="faixa-status" aria-hidden="true">${Object.keys(cores).map((s) => { const n = noAbrigo.filter((a) => a.status === s).length; return n > 0 && html`<span class="cheio-${cores[s]}" style="flex-grow:${n}"></span>`; })}</div>
      <ul class="legenda-status">${Object.keys(cores).map((s) => html`<li><a href="#/animais" data-acao="irParaStatus" data-valor="${s}"><span class="cheio-${cores[s]}"></span>${App.STATUS[s]}<strong>${noAbrigo.filter((a) => a.status === s).length}</strong></a></li>`)}</ul>
      <p class="suave menor">${App.plural(animais.filter(App.estaNaVitrine).length, 'está', 'estão')} na vitrine pública, de ${estado.vitrine().length} em toda a rede.</p></section>`;
  }

  const primeirosPassos = (org) => html`${App.cabecalho(`Boas-vindas, ${org.nome}`, 'Seu ambiente está pronto e vazio. Comece por aqui.')}
    <ol class="passos">
      <li><h2>Cadastre o primeiro animal</h2><p>Foto, idade e convivência já bastam. Ele entra na vitrine se o status for Disponível e o compartilhamento for Vitrine.</p><a class="botao primario" href="#/animais/novo">${icone('plus')}Cadastrar animal</a></li>
      <li><h2>Inclua os lares temporários</h2><p>Você passa a ver vagas livres e recebe aviso quando um lar está perto do fim do prazo.</p><a class="botao" href="#/lares">Abrir lares</a></li>
      <li><h2>Veja quem está na rede</h2><p>Animais compartilhados por outras organizações podem precisar de um lar que você conhece.</p><a class="botao" href="#/rede">Abrir rede</a></li>
    </ol>`;

  App.telas.inicio = () => {
    const org = estado.orgAtual();
    const animais = estado.meus('animais');
    if (!animais.length) return { titulo: 'Início', corpo: primeirosPassos(org) };
    const recentes = estado.meus('solicitacoes').filter((s) => App.ETAPAS_ABERTAS.includes(s.etapa)).sort((a, b) => b.criadaEm - a.criadaEm).slice(0, 5);
    const movimentos = estado.meus('movimentacoes').sort((a, b) => b.data - a.data).slice(0, 6);
    return {
      titulo: 'Início',
      corpo: html`${App.cabecalho('Início', 'O que precisa de você hoje.', html`<a class="botao primario" href="#/animais/novo">${icone('plus')}Cadastrar animal</a>`)}
        ${listaPendencias(pendencias())}
        <div class="duas-colunas"><section class="bloco"><header><h2>Interessados recentes</h2><a href="#/interessados">Ver todos</a></header>
          ${recentes.length ? html`<ul class="linhas">${recentes.map((s) => { const a = animais.find((x) => x.id === s.animalId); return html`<li>${App.miniatura(a, `${s.nome}, ${App.tempoAtras(s.criadaEm)}`, `#/interessados/${s.id}`)}${App.etiquetaNota(estado.compatibilidade(s.perfil, a).nota)}</li>`; })}</ul>` : html`<p class="suave">Ninguém em análise no momento.</p>`}</section>
        <div class="pilha">${situacao(animais)}
          <section class="bloco"><header><h2>Últimas movimentações</h2><a href="#/movimentacoes">Ver histórico</a></header>${App.listaMovimentos(movimentos, true)}</section></div></div>`,
    };
  };

  App.acoes.irParaStatus = ({ valor }) => { Object.assign(App.filtrosAnimais, { busca: '', status: valor, especie: '', nivel: '' }); };
})(globalThis.App ??= {});
