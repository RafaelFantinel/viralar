// Ficha do animal e formulário de cadastro.
(function (App) {
  const { html, icone, estado } = App;
  const LADO_MAXIMO_FOTO = 800;
  const QUALIDADE_JPEG = 0.8;
  const MAXIMO_FOTOS = 5;
  const TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp'];
  const CONVIVIO = { sim: 'Sim', nao: 'Não', '': 'Não testado' };
  const deConvivio = (v) => v === true ? 'sim' : v === false ? 'nao' : '';
  const paraConvivio = { sim: true, nao: false, '': null };
  const buscar = (id) => estado.meus('animais').find((a) => a.id === id);

  let aba = 'perfil';

  function explicarVisibilidade(a) {
    if (a.status === 'adotado') return 'Adotado: não aparece na vitrine nem na rede.';
    if (App.estaNaVitrine(a)) return 'Está na vitrine pública agora.';
    if (a.nivel === 'vitrine') return `Fora da vitrine enquanto estiver ${App.STATUS[a.status].toLowerCase()}. Volta quando ficar disponível.`;
    return `${App.NIVEIS[a.nivel].resumo}.`;
  }

  const controles = (a) => html`<aside class="pilha">
    <section class="bloco"><h2>Disponibilidade</h2>${App.seletorStatus(a, 'status-ficha')}
      <h2>Quem pode ver</h2>${a.status !== 'adotado' && html`<div class="niveis">${Object.entries(App.NIVEIS).map(([valor, n]) => html`<label class="opcao-nivel"><input type="radio" name="nivel" id="nivel-${valor}" value="${valor}" data-acao="mudarNivel" data-id="${a.id}" ${a.nivel === valor && 'checked'}>${icone(n.icone)}<span><strong>${n.rotulo}</strong><small>${n.resumo}</small></span></label>`)}</div>`}
      <p class="menor suave">${explicarVisibilidade(a)}</p>${App.estaNaVitrine(a) && html`<a class="menor" href="animal.html?id=${a.id}">Abrir página pública</a>`}</section>
    ${a.status !== 'adotado' && html`<section class="bloco"><h2>Onde está</h2><p>${estado.meus('lares').find((l) => l.id === a.larId)?.nome ?? 'Na sede'}</p><button class="botao bloco" data-acao="escolherLar" data-id="${a.id}">${icone('move-right')}Mudar de lugar</button></section>`}
  </aside>`;

  function abaPerfil(a) {
    const convive = (v) => v === null ? 'Não testado' : v ? 'Sim' : 'Não';
    const dados = [['Raça', a.raca], ['Porte', App.PORTES[a.porte]], ['Energia', App.ENERGIAS[a.energia]], ['Tempo sozinho', `Até ${a.horasSozinho} h`], ['Precisa de quintal', a.precisaQuintal ? 'Sim' : 'Não'], ['Tutor indicado', App.EXPERIENCIAS[a.experiencia]],
      ['Crianças', convive(a.criancas)], ['Cães', convive(a.caes)], ['Gatos', convive(a.gatos)], ['Castração', a.castrado ? 'Feita' : 'Pendente'], ['Vacinas', a.vacinado ? 'Em dia' : 'Pendentes'], ['Vermífugo', a.vermifugado ? 'Em dia' : 'Pendente']];
    return html`<p class="historia">${a.historia || 'Ainda sem história. Conte como ele chegou: ajuda quem está escolhendo.'}</p><dl class="dados">${dados.map(([t, v]) => html`<div><dt>${t}</dt><dd>${v}</dd></div>`)}</dl>`;
  }

  function abaInteressados(a) {
    const lista = estado.meus('solicitacoes').filter((s) => s.animalId === a.id).map((s) => ({ ...s, nota: estado.compatibilidade(s.perfil, a).nota })).sort((x, y) => y.nota - x.nota);
    return lista.length ? html`<ul class="linhas">${lista.map((s) => html`<li><a class="linha-link" href="#/interessados/${s.id}"><strong>${s.nome}</strong><small>${App.ETAPAS[s.etapa]}, chegou ${App.tempoAtras(s.criadaEm)}</small></a>${App.etiquetaNota(s.nota)}</li>`)}</ul>`
      : App.vazio('users', 'Ninguém se interessou ainda', App.estaNaVitrine(a) ? 'O animal já está na vitrine. Uma foto nova costuma ajudar.' : 'Só animais disponíveis e na vitrine recebem interessados.');
  }

  const ABAS = { perfil: ['Perfil', abaPerfil], interessados: ['Interessados', abaInteressados], historico: ['Histórico', (a) => App.listaMovimentos(estado.meus('movimentacoes').filter((m) => m.animalId === a.id).sort((x, y) => y.data - x.data), true)] };

  // Parceiros da rede veem o animal, mas não a gestão dele.
  const telaDeParceiro = (a) => ({ titulo: a.nome, corpo: html`<a class="voltar" href="#/rede">${icone('arrow-left')}Rede</a><div class="ficha-topo">${App.foto(a, '', false)}<div><h1 tabindex="-1">${a.nome}</h1><p>${App.resumoAnimal(a)}</p><p>${App.nomeOrg(estado.organizacao(a.orgId))}</p><button class="botao primario" data-acao="oferecerAjuda" data-id="${a.id}">${icone('hand-heart')}Oferecer ajuda</button></div></div><section class="bloco">${abaPerfil(a)}</section>` });

  App.telas.animal = (id) => {
    const a = buscar(id);
    if (!a) { const deOutra = estado.animalVisivel(id, estado.orgAtual().id); return deOutra ? telaDeParceiro(deOutra) : App.telaNaoEncontrada(); }
    return { titulo: a.nome, corpo: html`<a class="voltar" href="#/animais">${icone('arrow-left')}Animais</a>
      <div class="ficha-topo">${App.foto(a, '', false)}<div><h1 tabindex="-1">${a.nome}</h1><p>${App.resumoAnimal(a)}</p><p class="suave">No cadastro desde ${App.formatarData(a.cadastradoEm)}, ${App.plural(App.diasDesde(a.cadastradoEm), 'dia', 'dias')}</p>
        <div class="acoes-linha"><a class="botao" href="#/animais/${a.id}/editar">${icone('pencil')}Editar cadastro</a>${App.estaNaVitrine(a) && html`<button class="botao" data-acao="verCompativeis" data-id="${a.id}">${icone('sparkles')}Quem combina</button>`}<button class="botao discreto texto-perigo" data-acao="excluirAnimal" data-id="${a.id}">${icone('trash-2')}Excluir</button></div></div></div>
      <div class="ficha-corpo"><section class="bloco"><div class="abas" role="group" aria-label="Seções da ficha">${Object.entries(ABAS).map(([v, [r]]) => html`<button data-acao="trocarAba" data-valor="${v}" aria-pressed="${String(aba === v)}">${r}</button>`)}</div>${ABAS[aba][1](a)}</section>${controles(a)}</div>` };
  };

  // ---- Formulário ----
  let fotos = [];

  function reduzirFoto(arquivo) {
    return new Promise((resolver, rejeitar) => {
      const url = URL.createObjectURL(arquivo);
      const imagem = new Image();
      imagem.onload = () => {
        const escala = Math.min(1, LADO_MAXIMO_FOTO / Math.max(imagem.width, imagem.height));
        const tela = Object.assign(document.createElement('canvas'), { width: Math.round(imagem.width * escala), height: Math.round(imagem.height * escala) });
        tela.getContext('2d').drawImage(imagem, 0, 0, tela.width, tela.height);
        URL.revokeObjectURL(url);
        resolver(tela.toDataURL('image/jpeg', QUALIDADE_JPEG));
      };
      imagem.onerror = () => { URL.revokeObjectURL(url); rejeitar(new Error('Imagem inválida')); };
      imagem.src = url;
    });
  }

  function desenharFotos() {
    document.querySelector('#fotos').innerHTML = html`${fotos.map((f, i) => html`<li><img src="${f}" alt="Foto ${i + 1}">${i === 0 ? html`<span class="etiqueta tom-cinza">Capa</span>` : html`<button type="button" class="botao" data-acao="tornarCapa" data-id="${i}">Usar como capa</button>`}<button type="button" class="botao-icone" data-acao="removerFoto" data-id="${i}" aria-label="Remover foto ${i + 1}">${icone('x')}</button></li>`)}`;
    document.querySelector('.soltar').hidden = fotos.length >= MAXIMO_FOTOS;
  }

  async function receberFotos(arquivos) {
    const vagas = MAXIMO_FOTOS - fotos.length;
    const validos = [...arquivos].filter((a) => TIPOS_FOTO.includes(a.type));
    if (validos.length < arquivos.length) App.avisar('Use fotos em JPG, PNG ou WebP.', 'erro');
    if (validos.length > vagas) App.avisar(`Cada animal pode ter até ${MAXIMO_FOTOS} fotos. Ficaram as primeiras.`, 'erro');
    const lidas = await Promise.allSettled(validos.slice(0, vagas).map(reduzirFoto));
    if (lidas.some((l) => l.status === 'rejected')) App.avisar('Uma das fotos não pôde ser lida. Tente outro arquivo.', 'erro');
    fotos.push(...lidas.filter((l) => l.status === 'fulfilled').map((l) => l.value));
    if (document.querySelector('#fotos')) desenharFotos();
  }

  const campoSelect = (nome, rotulo, mapa, valor, vazio) => html`<div class="campo"><label for="${nome}">${rotulo}</label><select id="${nome}" name="${nome}" ${vazio && 'required'} data-vazio="Escolha uma opção.">${App.opcoes(mapa, valor, vazio)}</select></div>`;
  const fichaMarcar = (nome, rotulo, marcado) => html`<label class="ficha"><input type="checkbox" name="${nome}" ${marcado && 'checked'}>${rotulo}</label>`;

  function camposAnimal(a) {
    return html`<section class="bloco"><h2>Fotos</h2><ul id="fotos" class="fotos"></ul><label class="soltar">${icone('camera')}<span><strong>Escolher fotos</strong> ou arrastar para cá</span><small>JPG, PNG ou WebP, até ${MAXIMO_FOTOS}. A primeira vira a capa.</small><input class="so-leitor" type="file" id="arquivo" accept="${TIPOS_FOTO.join(',')}" multiple></label></section>
      <section class="bloco"><h2>Identificação</h2><div class="grade-campos">
        <div class="campo"><label for="nome">Nome</label><input id="nome" name="nome" required maxlength="40" value="${a.nome}" data-vazio="Dê um nome, mesmo que provisório."></div>
        <div class="campo"><label for="raca">Raça ou mistura</label><input id="raca" name="raca" maxlength="60" value="${a.raca ?? 'SRD'}"></div>
        ${campoSelect('especie', 'Espécie', App.ESPECIES, a.especie, 'Escolha')}${campoSelect('sexo', 'Sexo', App.SEXOS, a.sexo, 'Escolha')}${campoSelect('porte', 'Porte', App.PORTES, a.porte, 'Escolha')}
        <div class="campo"><label for="idadeMeses">Idade aproximada, em meses</label><input id="idadeMeses" name="idadeMeses" type="number" inputmode="numeric" min="0" max="360" required value="${a.idadeMeses}" data-vazio="Informe a idade aproximada."></div>
        <div class="campo largo"><label for="historia">História</label><textarea id="historia" name="historia" maxlength="800">${a.historia}</textarea></div></div></section>
      <section class="bloco"><h2>Convivência e rotina</h2><p class="suave">Estas respostas alimentam a compatibilidade. Se não testou, deixe assim: é melhor do que chutar.</p><div class="grade-campos tres">
        ${campoSelect('criancas', 'Convive com crianças', CONVIVIO, deConvivio(a.criancas))}${campoSelect('caes', 'Convive com cães', CONVIVIO, deConvivio(a.caes))}${campoSelect('gatos', 'Convive com gatos', CONVIVIO, deConvivio(a.gatos))}
        ${campoSelect('energia', 'Energia', App.ENERGIAS, a.energia ?? 2)}${campoSelect('horasSozinho', 'Aguenta ficar sozinho', { 2: 'Até 2 h', 4: 'Até 4 h', 6: 'Até 6 h', 8: 'Até 8 h', 10: 'Mais de 8 h' }, a.horasSozinho ?? 6)}${campoSelect('experiencia', 'Tutor indicado', App.EXPERIENCIAS, a.experiencia ?? 0)}</div>
        <div class="fichas">${fichaMarcar('precisaQuintal', 'Precisa de quintal', a.precisaQuintal)}</div></section>
      <section class="bloco"><h2>Saúde</h2><div class="fichas">${fichaMarcar('castrado', 'Castrado', a.castrado)}${fichaMarcar('vacinado', 'Vacinas em dia', a.vacinado)}${fichaMarcar('vermifugado', 'Vermifugado', a.vermifugado)}</div></section>
      ${a.id ? '' : html`<section class="bloco"><h2>Disponibilidade</h2><div class="grade-campos">${campoSelect('status', 'Status', App.STATUS_MANUAIS, 'disponivel')}${campoSelect('nivel', 'Quem pode ver', Object.fromEntries(Object.entries(App.NIVEIS).map(([v, n]) => [v, `${n.rotulo}: ${n.resumo.toLowerCase()}`])), estado.orgAtual().nivelPadrao)}</div></section>`}`;
  }

  function lerFormulario(formulario, novo) {
    const fd = new FormData(formulario);
    const campos = {
      nome: fd.get('nome').trim(), raca: fd.get('raca').trim() || 'SRD', historia: fd.get('historia').trim(), especie: fd.get('especie'), sexo: fd.get('sexo'), porte: fd.get('porte'), fotos,
      ...Object.fromEntries(['idadeMeses', 'energia', 'horasSozinho', 'experiencia'].map((c) => [c, Number(fd.get(c))])),
      ...Object.fromEntries(['criancas', 'caes', 'gatos'].map((c) => [c, paraConvivio[fd.get(c)]])),
      ...Object.fromEntries(['precisaQuintal', 'castrado', 'vacinado', 'vermifugado'].map((c) => [c, fd.has(c)])),
    };
    return novo ? { ...campos, status: fd.get('status'), nivel: fd.get('nivel') } : campos;
  }

  App.telas.formularioAnimal = (id) => {
    const a = id ? buscar(id) : {};
    if (!a) return App.telaNaoEncontrada();
    fotos = [...(a.fotos ?? [])];
    return {
      titulo: id ? `Editar ${a.nome}` : 'Cadastrar animal',
      corpo: html`<a class="voltar" href="${id ? `#/animais/${id}` : '#/animais'}">${icone('arrow-left')}${id ? a.nome : 'Animais'}</a>${App.cabecalho(id ? `Editar ${a.nome}` : 'Cadastrar animal')}
        <form id="form-animal" class="pilha formulario-animal" novalidate>${camposAnimal(a)}<div class="barra-salvar"><a class="botao" href="${id ? `#/animais/${id}` : '#/animais'}">Cancelar</a><button class="botao primario">${id ? 'Salvar alterações' : 'Cadastrar animal'}</button></div></form>`,
      aoMontar(raiz) {
        desenharFotos();
        const area = raiz.querySelector('.soltar');
        raiz.querySelector('#arquivo').addEventListener('change', (e) => { receberFotos([...e.target.files]); e.target.value = ''; });
        ['dragover', 'dragleave', 'drop'].forEach((tipo) => area.addEventListener(tipo, (e) => { e.preventDefault(); area.classList.toggle('sobre', tipo === 'dragover'); if (tipo === 'drop') receberFotos(e.dataTransfer.files); }));
        raiz.querySelector('#form-animal').addEventListener('submit', (e) => {
          e.preventDefault();
          if (!App.validar(e.target)) return;
          const campos = lerFormulario(e.target, !id);
          const { ok, resultado } = App.tentar(() => estado.salvarAnimal(campos, id), id ? 'Alterações salvas.' : App.estaNaVitrine(campos) ? `${campos.nome} já está na vitrine.` : `${campos.nome} foi cadastrado.`);
          if (ok) { aba = 'perfil'; location.hash = `#/animais/${resultado}`; }
        });
      },
    };
  };

  Object.assign(App.acoes, {
    trocarAba: ({ valor }) => { aba = valor; App.renderizar(); },
    removerFoto: ({ id }) => { fotos.splice(Number(id), 1); desenharFotos(); },
    tornarCapa: ({ id }) => { fotos.unshift(...fotos.splice(Number(id), 1)); desenharFotos(); },
    excluirAnimal({ id }) {
      const a = buscar(id);
      App.abrirDialogo({ titulo: `Excluir ${a.nome}?`, perigo: true, confirmar: 'Excluir cadastro', corpo: html`<p>O histórico e os interessados de ${a.nome} também serão apagados. Se ele foi adotado, registre a adoção em vez de excluir.</p>`,
        aoConfirmar: () => { const { ok } = App.tentar(() => estado.excluirAnimal(id), `Cadastro de ${a.nome} excluído.`); if (ok) location.hash = '#/animais'; return ok; } });
    },
    escolherLar({ id }) {
      const a = buscar(id);
      const lares = estado.meus('lares');
      App.abrirDialogo({ titulo: `Mudar ${a.nome} de lugar`, confirmar: 'Confirmar mudança', corpo: html`<fieldset class="campo"><legend class="so-leitor">Novo lugar</legend><div class="opcoes-lar">
        <label class="opcao-nivel"><input type="radio" name="lar" value="" ${!a.larId && 'checked'}>${icone('building-2')}<span><strong>Sede</strong><small>Sem lar temporário</small></span></label>
        ${lares.map((l) => { const motivo = App.motivoParaNaoReceber(l, a, estado.meus('animais')); return html`<label class="opcao-nivel"><input type="radio" name="lar" value="${l.id}" ${a.larId === l.id && 'checked'} ${motivo && 'disabled'}>${icone('house')}<span><strong>${l.nome}</strong><small>${motivo || `${App.plural(l.capacidade - App.ocupacaoDoLar(l, estado.meus('animais')), 'vaga livre', 'vagas livres')}, ${l.bairro}`}</small></span></label>`; })}</div></fieldset>`,
        aoConfirmar: (fd) => (fd.get('lar') || null) === a.larId || App.agir(() => estado.moverParaLar(id, fd.get('lar')), `${a.nome} mudou de lugar.`).ok });
    },
  });
})(globalThis.App ??= {});
