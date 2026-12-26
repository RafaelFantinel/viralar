// Utilitários de interface compartilhados pela vitrine e pelo painel.
(function (App) {
  const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  class HtmlSeguro {
    constructor(texto) { this.texto = texto; }
    toString() { return this.texto; }
  }

  function paraHtml(valor) {
    if (valor === null || valor === undefined || valor === false || valor === true) return '';
    if (Array.isArray(valor)) return valor.map(paraHtml).join('');
    if (valor instanceof HtmlSeguro) return valor.texto;
    return String(valor).replace(/[&<>"']/g, (c) => ESCAPES[c]);
  }

  // Todo valor interpolado é escapado, a menos que também venha de html`...`.
  const html = (partes, ...valores) => new HtmlSeguro(partes.reduce((saida, parte, i) => saida + paraHtml(valores[i - 1]) + parte));

  const icone = (nome, classe = '') => new HtmlSeguro(`<svg class="icone ${classe}" viewBox="0 0 24 24" aria-hidden="true">${App.ICONES[nome] ?? ''}</svg>`);

  const formatarData = (data) => new Date(data).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }).replaceAll(' de ', ' ').replace('.', '');
  const plural = (n, um, varios) => `${n.toLocaleString('pt-BR')} ${n === 1 ? um : varios}`;

  function tempoAtras(data) {
    const dias = App.diasDesde(data);
    if (dias === 0) return 'hoje';
    if (dias === 1) return 'ontem';
    return dias < 60 ? `há ${dias} dias` : `há ${Math.floor(dias / 30)} meses`;
  }

  const TONS_STATUS = { disponivel: 'verde', reservado: 'azul', tratamento: 'ambar', indisponivel: 'cinza', adotado: 'roxo' };
  const etiqueta = (texto, tom = 'cinza', nomeIcone = '') => html`<span class="etiqueta tom-${tom}">${nomeIcone && icone(nomeIcone)}${texto}</span>`;
  const etiquetaStatus = (status) => etiqueta(App.STATUS[status], TONS_STATUS[status]);
  const etiquetaNivel = (nivel) => html`<span class="nivel" title="${App.NIVEIS[nivel].resumo}">${icone(App.NIVEIS[nivel].icone)}${App.NIVEIS[nivel].rotulo}</span>`;
  const etiquetaNota = (nota) => { const c = App.classificarNota(nota); return html`<span class="nota tom-${c.tom}"><strong>${nota}%</strong> ${c.rotulo.toLowerCase()}</span>`; };

  const marca = (destino = 'index.html') => html`<a class="marca" href="${destino}">${icone('paw-print')}${App.MARCA}</a>`;

  const iniciais = (nome) => nome.replace(/^(ONG|Família)\s/i, '').split(/\s+/).filter((p) => p.length > 1).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
  const seloOrg = (org, tamanho = '') => html`<span class="selo-org ${tamanho}" style="--cor-org:${org.cor}" aria-hidden="true">${iniciais(org.nome)}</span>`;
  const nomeOrg = (org) => html`<span class="nome-org"><span class="ponto-org" style="--cor-org:${org.cor}"></span>${org.nome}</span>`;

  const foto = (animal, classe = '', preguicosa = true) => animal.fotos[0]
    ? html`<img class="${classe}" src="${animal.fotos[0]}" alt="Foto de ${animal.nome}" width="800" height="800" ${preguicosa && new HtmlSeguro('loading="lazy"')}>`
    : html`<span class="sem-foto ${classe}" role="img" aria-label="${animal.nome} ainda sem foto">${icone(animal.especie === 'gato' ? 'cat' : 'dog')}</span>`;

  const resumoAnimal = (a) => `${App.ESPECIES[a.especie]}, ${App.SEXOS[a.sexo].toLowerCase()}, ${App.textoIdade(a.idadeMeses)}`;

  const opcoes = (mapa, atual, vazio) => html`${vazio !== undefined && html`<option value="">${vazio}</option>`}${Object.entries(mapa).map(([valor, rotulo]) =>
    html`<option value="${valor}" ${String(atual ?? '') === valor && 'selected'}>${rotulo.rotulo ?? rotulo}</option>`)}`;

  const vazio = (nomeIcone, titulo, texto, acao = '') => html`<div class="vazio">${icone(nomeIcone)}<h3>${titulo}</h3><p>${texto}</p>${acao}</div>`;

  const listaCriterios = (criterios) => html`<ul class="criterios">${criterios.map((c) => {
    const [nomeIcone, tom] = c.nota >= 0.8 ? ['circle-check', 'verde'] : c.nota >= 0.4 ? ['info', 'ambar'] : ['circle-x', 'vermelho'];
    return html`<li><span class="tom-texto-${tom}">${icone(nomeIcone)}</span><span><strong>${c.nome}</strong> ${c.texto}</span></li>`;
  })}</ul>`;

  function avisar(texto, tipo = 'ok') {
    let area = document.querySelector('.avisos');
    if (!area) {
      area = Object.assign(document.createElement('div'), { className: 'avisos' });
      area.setAttribute('role', 'status');
      document.body.append(area);
    }
    const aviso = document.createElement('p');
    aviso.className = `aviso ${tipo}`;
    aviso.innerHTML = html`${icone(tipo === 'erro' ? 'triangle-alert' : 'circle-check')}<span>${texto}</span>`;
    area.append(aviso);
    // Um <dialog> modal fica na top layer; o popover coloca o aviso acima dele.
    if (area.showPopover) { area.popover = 'manual'; if (area.matches(':popover-open')) area.hidePopover(); area.showPopover(); }
    setTimeout(() => aviso.remove(), tipo === 'erro' ? 7000 : 4500);
  }

  // Executa uma ação do estado e traduz falhas em mensagens para a pessoa.
  function tentar(acao, sucesso) {
    try {
      const resultado = acao();
      if (sucesso) avisar(typeof sucesso === 'function' ? sucesso(resultado) : sucesso);
      return { ok: true, resultado };
    } catch (erro) {
      if (!(erro instanceof App.ErroDeUso)) console.error('Erro inesperado', erro);
      avisar(erro instanceof App.ErroDeUso ? erro.message : 'Algo deu errado. Recarregue a página e tente de novo.', 'erro');
      return { ok: false };
    }
  }

  function abrirDialogo({ titulo, corpo, confirmar, perigo = false, aoConfirmar }) {
    const dialogo = document.createElement('dialog');
    dialogo.className = 'dialogo';
    dialogo.setAttribute('aria-labelledby', 'titulo-dialogo');
    dialogo.innerHTML = html`<form method="dialog" novalidate>
      <header><h2 id="titulo-dialogo">${titulo}</h2><button type="button" class="botao-icone" data-fechar aria-label="Fechar">${icone('x')}</button></header>
      <div class="dialogo-corpo">${corpo}</div>
      <footer><button type="button" class="botao" data-fechar>Cancelar</button><button class="botao ${perigo ? 'perigo' : 'primario'}">${confirmar}</button></footer>
    </form>`;
    document.body.append(dialogo);
    dialogo.addEventListener('close', () => dialogo.remove());
    dialogo.addEventListener('click', (e) => { if (e.target === dialogo || e.target.closest('[data-fechar]')) dialogo.close(); });
    dialogo.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault();
      if (validar(e.target) && aoConfirmar(new FormData(e.target)) !== false) dialogo.close();
    });
    dialogo.showModal();
  }

  function mensagemDeErro(campo) {
    if (campo.validity.valueMissing) return campo.type === 'checkbox' ? 'Marque para continuar.' : campo.dataset.vazio ?? 'Preencha este campo.';
    if (campo.validity.typeMismatch) return 'Use um e-mail completo, como nome@email.com.';
    if (campo.validity.tooShort) return `Use pelo menos ${campo.minLength} caracteres.`;
    if (campo.validity.rangeUnderflow) return `O valor mínimo é ${campo.min}.`;
    if (campo.validity.rangeOverflow) return campo.type === 'date' ? 'Use uma data até hoje.' : `O valor máximo é ${campo.max}.`;
    return campo.validity.patternMismatch ? campo.title : '';
  }

  function mostrarErro(campo) {
    const caixa = campo.closest('.campo, .opcao-linha, fieldset') ?? campo.parentElement;
    caixa.querySelector(':scope > .erro')?.remove();
    const texto = mensagemDeErro(campo);
    campo.toggleAttribute('aria-invalid', Boolean(texto));
    if (!texto) { campo.removeAttribute('aria-describedby'); return; }
    campo.setAttribute('aria-invalid', 'true');
    const erro = Object.assign(document.createElement('p'), { className: 'erro', id: `erro-${campo.name}`, textContent: texto });
    campo.setAttribute('aria-describedby', erro.id);
    caixa.append(erro);
  }

  function validar(formulario) {
    const campos = [...formulario.elements].filter((c) => c.willValidate && c.name);
    const vistos = new Set();
    campos.filter((c) => c.type !== 'radio' || (!vistos.has(c.name) && vistos.add(c.name))).forEach(mostrarErro);
    const primeiro = campos.find((c) => !c.validity.valid);
    primeiro?.focus();
    return !primeiro;
  }

  document.addEventListener('change', (e) => { if (e.target.getAttribute?.('aria-invalid')) mostrarErro(e.target); });

  // Delegação: <button data-acao="nome" data-id="..."> chama App.acoes.nome(dataset, elemento, evento).
  App.acoes = {};
  document.addEventListener('click', (e) => {
    const alvo = e.target.closest('[data-acao]');
    if (alvo && !alvo.matches('select, input')) App.acoes[alvo.dataset.acao]?.(alvo.dataset, alvo, e);
  });
  document.addEventListener('change', (e) => {
    if (e.target.matches('select[data-acao], input[data-acao]')) App.acoes[e.target.dataset.acao]?.(e.target.dataset, e.target, e);
  });

  const camposPerfil = (p = {}) => html`
    <div class="campo"><label for="p-moradia">Onde você mora</label><select id="p-moradia" name="moradia" required data-vazio="Escolha o tipo de moradia.">${opcoes(App.MORADIAS, p.moradia, 'Escolha')}</select></div>
    <div class="campo"><label for="p-horas">Tempo que o animal ficaria sozinho por dia</label><select id="p-horas" name="horasSozinho" required data-vazio="Escolha uma faixa.">${opcoes({ 2: 'Até 2 horas', 4: 'Até 4 horas', 6: 'Até 6 horas', 8: 'Até 8 horas', 10: 'Mais de 8 horas' }, p.horasSozinho, 'Escolha')}</select></div>
    <div class="campo"><label for="p-energia">Ritmo da casa</label><select id="p-energia" name="energia" required data-vazio="Escolha o ritmo da casa.">${opcoes({ 1: 'Calmo, mais tempo em casa', 2: 'Moderado, passeios diários', 3: 'Agitado, exercício todo dia' }, p.energia, 'Escolha')}</select></div>
    <div class="campo"><label for="p-experiencia">Experiência com animais</label><select id="p-experiencia" name="experiencia" required data-vazio="Escolha uma opção.">${opcoes(App.EXPERIENCIAS, p.experiencia, 'Escolha')}</select></div>
    <fieldset class="campo largo"><legend>Quem já vive na casa</legend><div class="fichas">
      ${[['criancas', 'Crianças', 'baby'], ['caes', 'Cães', 'dog'], ['gatos', 'Gatos', 'cat']].map(([nome, rotulo, ic]) => html`<label class="ficha"><input type="checkbox" name="${nome}" ${p[nome] && 'checked'}>${icone(ic)}${rotulo}</label>`)}
    </div></fieldset>`;

  function lerPerfil(fd, extras = {}) {
    return {
      especie: '', porte: '', cidade: '', ...extras,
      moradia: fd.get('moradia'), horasSozinho: Number(fd.get('horasSozinho')), energia: Number(fd.get('energia')), experiencia: Number(fd.get('experiencia')),
      criancas: fd.has('criancas'), caes: fd.has('caes'), gatos: fd.has('gatos'),
    };
  }

  const lerSessao = (chave) => { try { return JSON.parse(sessionStorage.getItem(chave)) ?? undefined; } catch { return undefined; } };

  Object.assign(App, {
    html, icone, marca, formatarData, plural, tempoAtras, etiqueta, etiquetaStatus, etiquetaNivel, etiquetaNota, seloOrg, nomeOrg, foto, resumoAnimal,
    opcoes, vazio, listaCriterios, avisar, tentar, abrirDialogo, validar, camposPerfil, lerPerfil, lerSessao, CHAVE_PERFIL: 'viralar:perfil',
  });
  App.estado = App.criarEstado(localStorage);
})(globalThis.App ??= {});
