(function (App) {
  const { html, icone, estado } = App;
  const animal = estado.animalVisivel(App.param('id'), null);
  if (!animal) { App.naoEncontrado(); return; }
  const org = estado.organizacao(animal.orgId);
  const perfilSalvo = App.lerSessao(App.CHAVE_PERFIL) ?? {};
  document.title = `Quero adotar ${animal.nome} | ${App.MARCA}`;

  App.conteudo.innerHTML = html`<div class="limite pagina">
    <a class="voltar" href="animal.html?id=${animal.id}">${icone('arrow-left')}Voltar para ${animal.nome}</a>
    <div class="com-lateral">
      <form class="formulario" novalidate>
        <header><h1>Quero adotar ${animal.nome}</h1><p class="suave">Conte como é a sua casa. Não existe resposta certa: a ideia é saber se ${animal.nome} vai ficar bem com você.</p></header>
        <section><h2>Seu contato</h2><div class="grade-campos">
          <div class="campo largo"><label for="nome">Nome completo</label><input id="nome" name="nome" autocomplete="name" required minlength="3" maxlength="120" data-vazio="Informe seu nome."></div>
          <div class="campo"><label for="email">E-mail</label><input id="email" name="email" type="email" autocomplete="email" required maxlength="160" data-vazio="Informe um e-mail para a resposta."></div>
          <div class="campo"><label for="telefone">WhatsApp</label><input id="telefone" name="telefone" type="tel" autocomplete="tel" required pattern="[\\d\\s\\(\\)\\+\\-]{10,20}" title="Use DDD e número, como (19) 91234-5678." data-vazio="Informe um número com DDD."></div>
          <div class="campo largo"><label for="cidade">Cidade</label><input id="cidade" name="cidade" autocomplete="address-level2" required maxlength="80" value="${perfilSalvo.cidade}" data-vazio="Informe a sua cidade."></div>
        </div></section>
        <section><h2>Sua casa e rotina</h2>${perfilSalvo.moradia && html`<p class="recado">${icone('info')}Trouxemos suas respostas de “Encontrar meu par”. Confira antes de enviar.</p>`}
          <div class="grade-campos">${App.camposPerfil(perfilSalvo)}</div></section>
        <section><h2>Mensagem</h2>
          <div class="campo"><label for="mensagem">Por que ${animal.nome}? (opcional)</label><textarea id="mensagem" name="mensagem" maxlength="600" aria-describedby="dica-msg"></textarea><p class="dica" id="dica-msg">Dúvidas e melhores horários para contato também cabem aqui.</p></div></section>
        <label class="opcao-linha"><input type="checkbox" name="aceite" required><span>Autorizo o envio destes dados para ${org.nome} analisar esta adoção.</span></label>
        <button class="botao primario">Enviar interesse</button>
      </form>
      <aside class="lateral"><div class="mini">${App.foto(animal, '', false)}<div><strong>${animal.nome}</strong><p>${App.resumoAnimal(animal)}</p></div></div>
        <h2>Quem vai ler</h2><p>${App.nomeOrg(org)}</p>
        <p class="suave">${icone('shield-check')}As outras organizações da rede não recebem seus dados.</p></aside>
    </div></div>`;

  function mostrarConfirmacao(nome) {
    App.conteudo.innerHTML = html`<div class="limite pagina confirmacao">${App.foto(animal, '', false)}
      <div><h1 tabindex="-1">Pronto, ${nome.split(' ')[0]}. ${org.nome} recebeu seu interesse.</h1>
      <p>Agora a organização lê suas respostas e entra em contato pelo WhatsApp ou e-mail que você informou.</p>
      <p>Até a adoção ser confirmada, ${animal.nome} continua na vitrine e outras pessoas podem se interessar.</p>
      <div class="acoes-linha"><a class="botao primario" href="index.html">Voltar para a vitrine</a><a class="botao" href="encontrar.html">Ver outros que combinam comigo</a></div></div></div>`;
    scrollTo(0, 0);
    document.querySelector('h1').focus();
  }

  document.querySelector('.formulario').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!App.validar(e.target)) return;
    const fd = new FormData(e.target);
    const texto = (campo) => fd.get(campo).trim();
    const perfil = App.lerPerfil(fd, { cidade: texto('cidade') });
    const { ok } = App.tentar(() => estado.enviarInteresse(animal.id, { nome: texto('nome'), email: texto('email'), telefone: texto('telefone'), mensagem: texto('mensagem'), perfil }));
    if (!ok) return;
    sessionStorage.setItem(App.CHAVE_PERFIL, JSON.stringify(perfil));
    mostrarConfirmacao(texto('nome'));
  });
})(globalThis.App ??= {});
