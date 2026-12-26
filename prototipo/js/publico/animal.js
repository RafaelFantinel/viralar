(function (App) {
  const { html, icone, estado } = App;
  const animal = estado.animalVisivel(App.param('id'), null);
  if (!animal) { App.naoEncontrado(); return; }
  const org = estado.organizacao(animal.orgId);
  document.title = `${animal.nome} para adoção | ${App.MARCA}`;

  const convivio = [['criancas', 'crianças', 'baby'], ['caes', 'cães', 'dog'], ['gatos', 'gatos', 'cat']].map(([campo, quem, ic]) => {
    const [texto, tom] = animal[campo] === null ? ['Ainda não testado com', 'cinza'] : animal[campo] ? ['Convive com', 'verde'] : ['Não convive com', 'vermelho'];
    return html`<li><span class="quadro tom-${tom}">${icone(ic)}</span>${texto} ${quem}</li>`;
  });

  const saude = [[animal.castrado, 'Castrado', 'Castração combinada para quando tiver idade'], [animal.vacinado, 'Vacinas em dia', 'Vacinas em andamento'], [animal.vermifugado, 'Vermifugado', 'Vermífugo pendente']]
    .map(([ok, sim, nao]) => html`<li>${icone(ok ? 'circle-check' : 'clock', ok ? 'tom-texto-verde' : 'tom-texto-ambar')}${ok ? (animal.sexo === 'F' ? sim.replace(/ado$/, 'ada') : sim) : nao}</li>`);

  const rotina = [
    ['Energia', App.ENERGIAS[animal.energia]], ['Sozinho por dia', `até ${animal.horasSozinho} horas`],
    ['Espaço', animal.precisaQuintal ? 'precisa de quintal' : 'vive bem em apartamento'], ['Tutor', animal.experiencia ? 'com experiência' : 'pode ser a primeira vez'],
  ];
  const semelhantes = estado.vitrine().filter((a) => a.id !== animal.id && a.especie === animal.especie)
    .sort((a, b) => Math.abs(a.energia - animal.energia) - Math.abs(b.energia - animal.energia) || a.cadastradoEm - b.cadastradoEm).slice(0, 4);
  const dias = App.diasDesde(animal.cadastradoEm);

  App.conteudo.innerHTML = html`<div class="limite pagina">
    <a class="voltar" href="index.html">${icone('arrow-left')}Todos os animais</a>
    <div class="perfil">
      <div class="perfil-fotos">${App.foto(animal, 'principal', false)}
        ${animal.fotos.length > 1 && html`<div class="miniaturas">${animal.fotos.map((f, i) => html`<button data-acao="trocarFoto" data-foto="${i}" aria-label="Ver foto ${i + 1}" aria-pressed="${String(i === 0)}"><img src="${f}" alt="" width="80" height="80"></button>`)}</div>`}
      </div>
      <div class="perfil-painel">
        <h1>${animal.nome}</h1>
        <p class="perfil-resumo">${App.resumoAnimal(animal)}. ${animal.raca}, porte ${App.PORTES[animal.porte].toLowerCase()}.</p>
        <p class="perfil-local">${icone('map-pin')}${org.cidade}, ${org.uf}<span>${icone('clock')}${dias ? `Espera há ${App.plural(dias, 'dia', 'dias')}` : 'Chegou hoje'}</span></p>
        <dl class="rotina">${rotina.map(([t, v]) => html`<div><dt>${t}</dt><dd>${v}</dd></div>`)}</dl>
        <a class="botao primario bloco" href="interesse.html?id=${animal.id}">Quero adotar ${animal.nome}</a>
        <div class="perfil-org">${App.seloOrg(org)}<div><strong>${org.nome}</strong><p>${org.tipo === 'ong' ? 'ONG' : 'Protetor independente'} em ${org.cidade}. ${org.sobre}</p>
          <a href="index.html?org=${org.id}">Ver animais desta organização</a></div></div>
      </div>
    </div>
    <div class="perfil-detalhes">
      <section><h2>A história</h2><p>${animal.historia}</p></section>
      <section><h2>Convivência</h2><ul class="lista-quadros">${convivio}</ul></section>
      <section><h2>Saúde</h2><ul class="lista-icones">${saude}</ul></section>
    </div>
    ${semelhantes.length > 0 && html`<section class="semelhantes"><h2>Ritmo parecido, também esperando</h2><div class="grade quatro">${semelhantes.map((a) => App.cartaoPublico(a))}</div></section>`}
  </div>`;

  App.acoes.trocarFoto = ({ foto }, botao) => {
    document.querySelector('.principal').src = animal.fotos[Number(foto)];
    document.querySelectorAll('.miniaturas button').forEach((b) => b.setAttribute('aria-pressed', String(b === botao)));
  };
})(globalThis.App ??= {});
