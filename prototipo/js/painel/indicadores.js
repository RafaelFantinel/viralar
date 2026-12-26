(function (App) {
  const { html, estado } = App;
  const ALTURA = 200;
  const nomeMes = (data, estilo = 'short') => data.toLocaleDateString('pt-BR', { month: estilo }).replace('.', '');
  const somar = (lista) => lista.reduce((a, b) => a + b, 0);

  function graficoAdocoes({ meses, series }) {
    const totais = meses.map((_, i) => somar(series.map((s) => s.valores[i])));
    const passo = Math.max(1, Math.ceil(Math.max(...totais) / 3));
    const topo = passo * 3;
    const visiveis = series.filter((s) => somar(s.valores) > 0);
    const descricao = (i) => `${nomeMes(meses[i], 'long')}: ${App.plural(totais[i], 'adoção', 'adoções')}. ${visiveis.map((s) => `${s.org.nome} ${s.valores[i]}`).join(', ')}`;
    return html`<ul class="legenda">${visiveis.map((s) => html`<li>${App.nomeOrg(s.org)}</li>`)}</ul>
      <div class="grafico" style="--altura:${ALTURA}px"><div class="eixo" aria-hidden="true">${[3, 2, 1, 0].map((n) => html`<span>${n * passo}</span>`)}</div>
        <div class="colunas">${meses.map((mes, i) => html`<button class="coluna-mes" aria-label="${descricao(i)}"><span class="pilha-barra"><strong>${totais[i]}</strong>${[...visiveis].reverse().map((s) => s.valores[i] > 0 && html`<span style="height:${(s.valores[i] / topo) * 100}%;background:${s.org.cor}"></span>`)}</span><span class="rotulo-mes">${nomeMes(mes)}</span>
          <span class="dica-grafico" aria-hidden="true"><b>${nomeMes(mes, 'long')}</b>${visiveis.map((s) => html`<span>${App.nomeOrg(s.org)}<b>${s.valores[i]}</b></span>`)}</span></button>`)}</div></div>
      <details class="ver-tabela"><summary>Ver como tabela</summary><div class="tabela"><table><thead><tr><th>Organização</th>${meses.map((m) => html`<th class="direita">${nomeMes(m)}</th>`)}<th class="direita">Total</th></tr></thead><tbody>${series.map((s) => html`<tr><td>${App.nomeOrg(s.org)}</td>${s.valores.map((v) => html`<td class="direita num">${v}</td>`)}<td class="direita num"><strong>${somar(s.valores)}</strong></td></tr>`)}</tbody></table></div></details>`;
  }

  const funil = (etapas) => html`<ul class="barras">${etapas.map((e) => html`<li><span>${e.rotulo}</span><span class="trilho"><span style="width:${etapas[0].valor ? (e.valor / etapas[0].valor) * 100 : 0}%"></span></span><strong class="num">${e.valor}</strong></li>`)}</ul>`;

  App.telas.indicadores = () => {
    const i = estado.indicadores();
    const org = estado.orgAtual();
    const minhas = somar(i.series.find((s) => s.org.id === org.id).valores);
    const meuFunil = App.indicadoresDaRede({ ...estado.dados(), solicitacoes: estado.meus('solicitacoes') }).funil;
    const resumo = [
      [i.adocoesNoPeriodo, 'adoções na rede em 6 meses', minhas ? `${minhas} da sua organização` : 'A sua ainda não registrou'],
      [i.diasAteAdocao, 'dias, em média, até a adoção', 'Média dos 5 meses anteriores'],
      [i.naVitrine, 'animais na vitrine agora', `${App.plural(i.esperandoMuito, 'espera', 'esperam')} há mais de 90 dias`],
    ];
    return { titulo: 'Indicadores', corpo: html`${App.cabecalho('Indicadores da rede', 'Números somados de todas as organizações, sem dados pessoais. Histórico fictício de demonstração.')}
      <dl class="resumo">${resumo.map(([n, r, d]) => html`<div><dt>${r}</dt><dd>${n}</dd><p>${d}</p></div>`)}</dl>
      <section class="bloco"><h2>Adoções por mês</h2>${graficoAdocoes(i)}</section>
      <div class="duas-colunas iguais"><section class="bloco"><h2>Do interesse à adoção, na rede</h2><p class="suave menor">Quantas solicitações chegaram a cada etapa.</p>${funil(i.funil)}</section>
      <section class="bloco"><h2>Na sua organização</h2><p class="suave menor">Mesmas etapas, só com os seus interessados.</p>${meuFunil[0].valor ? funil(meuFunil) : html`<p class="suave">Ainda sem interessados.</p>`}</section></div>` };
  };
})(globalThis.App ??= {});
