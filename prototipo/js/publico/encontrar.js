(function (App) {
  const { html, icone, estado } = App;
  const MAXIMO = 9;
  const salvo = App.lerSessao(App.CHAVE_PERFIL) ?? {};

  App.conteudo.innerHTML = html`<div class="limite pagina">
    <header class="cabeca"><h1>Quem combina com a sua rotina?</h1><p class="suave">Responda sobre a casa e veja a lista mudar. As respostas ficam só neste navegador até você decidir enviar um interesse.</p></header>
    <div class="com-lateral encontrar">
      <form class="lateral" novalidate>
        <div class="grade-campos uma">
          <div class="campo"><label for="especie">Procuro</label><select id="especie" name="especie">${App.opcoes({ cao: 'Um cão', gato: 'Um gato' }, salvo.especie, 'Cão ou gato, tanto faz')}</select></div>
          <div class="campo"><label for="porte">Porte</label><select id="porte" name="porte">${App.opcoes(App.PORTES, salvo.porte, 'Qualquer porte')}</select></div>
          ${App.camposPerfil(salvo)}
          <div class="campo"><label for="cidade">Cidade (opcional)</label><input id="cidade" name="cidade" maxlength="80" value="${salvo.cidade}"></div>
        </div>
        <button class="botao primario bloco">Ver quem combina</button>
      </form>
      <section id="resultado" aria-live="polite"></section>
    </div></div>`;

  const formulario = document.querySelector('form.lateral');
  const area = document.querySelector('#resultado');

  function explicar({ nota, criterios }) {
    const melhor = criterios.filter((c) => c.nota === 1 && c.nome !== 'Espécie' && c.nome !== 'Porte').slice(0, 2);
    const atencao = criterios.find((c) => c.nota < 0.6 && c.nome !== 'Distância');
    return html`<div class="motivos">${App.etiquetaNota(nota)}<ul class="lista-icones">${melhor.map((c) => html`<li>${icone('check', 'tom-texto-verde')}${c.texto}</li>`)}${atencao && html`<li>${icone('info', 'tom-texto-ambar')}${atencao.texto}</li>`}</ul></div>`;
  }

  function mostrar() {
    const fd = new FormData(formulario);
    const perfil = App.lerPerfil(fd, { especie: fd.get('especie'), porte: fd.get('porte'), cidade: fd.get('cidade').trim() });
    sessionStorage.setItem(App.CHAVE_PERFIL, JSON.stringify(perfil));
    // Impedimentos (crianças, cães, gatos) tiram o animal da lista em vez de só baixar a nota.
    const avaliados = estado.vitrine().filter((a) => !perfil.especie || a.especie === perfil.especie)
      .map((animal) => ({ animal, ...estado.compatibilidade(perfil, animal) }));
    const pares = avaliados.filter((p) => !p.impedimentos.length).sort((a, b) => b.nota - a.nota || a.animal.cadastradoEm - b.animal.cadastradoEm).slice(0, MAXIMO);
    const fora = avaliados.filter((p) => p.impedimentos.length).length;
    area.innerHTML = pares.length ? html`<h2>${App.plural(pares.length, 'sugestão', 'sugestões')} para você</h2>
      <p class="suave">${fora > 0 && `${App.plural(fora, 'animal ficou', 'animais ficaram')} de fora porque não se ${fora === 1 ? 'dá' : 'dão'} bem com quem já vive na casa. `}Em caso de empate, quem espera há mais tempo aparece antes.</p>
      <div class="grade">${pares.map((p) => App.cartaoPublico(p.animal, explicar(p)))}</div>`
      : App.vazio('paw-print', 'Ninguém se encaixa agora', 'Os animais disponíveis não convivem bem com quem já mora na sua casa. Tente outra espécie ou volte em alguns dias.');
  }

  const completo = () => [...formulario.querySelectorAll('[required]')].every((c) => c.value);
  formulario.addEventListener('submit', (e) => { e.preventDefault(); if (App.validar(formulario)) { mostrar(); area.scrollIntoView({ block: 'nearest' }); } });
  formulario.addEventListener('change', () => { if (completo()) mostrar(); });
  if (completo()) mostrar();
  else area.innerHTML = App.vazio('sparkles', 'As sugestões aparecem aqui', 'Preencha moradia, tempo sozinho, ritmo e experiência. Cada sugestão vem com o motivo.');
})(globalThis.App ??= {});
