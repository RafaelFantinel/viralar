(function (App) {
  const { html, icone, estado } = App;
  const irParaPainel = () => { location.href = 'painel.html'; };

  App.conteudo.innerHTML = html`<div class="acesso"><div class="acesso-forma">
    <h1>Entrar no seu ambiente</h1><p class="suave">Para ONGs e protetores que fazem parte da rede.</p>
    <section class="demo" aria-labelledby="demo-titulo"><h2 id="demo-titulo">Contas de demonstração</h2><p class="suave menor">Entre em mais de uma para ver que cada ambiente mostra só os próprios dados.</p>
      <ul>${estado.dados().organizacoes.map((org) => html`<li><button data-acao="entrarDemo" data-id="${org.id}">${App.seloOrg(org)}<span><strong>${org.nome}</strong><small>${org.tipo === 'ong' ? 'ONG' : 'Protetor independente'}, ${org.cidade}</small></span>${icone('arrow-right')}</button></li>`)}</ul></section>
    <form novalidate><h2>Ou use seu e-mail</h2>
      <div class="campo"><label for="email">E-mail</label><input id="email" name="email" type="email" autocomplete="username" required data-vazio="Informe seu e-mail."></div>
      <div class="campo"><label for="senha">Senha</label><input id="senha" name="senha" type="password" autocomplete="current-password" required data-vazio="Informe sua senha." aria-describedby="dica-senha"><p class="dica" id="dica-senha">Nesta demonstração a senha não é conferida nem guardada. Não use uma senha real.</p></div>
      <button class="botao primario bloco">Entrar</button></form>
    <p>Ainda não participa? <a href="cadastro.html">Crie o ambiente da sua organização</a></p>
  </div><img src="assets/animais/65.jpg" alt="Caramelo, cão sem raça definida, olhando para a câmera" width="800" height="800"></div>`;

  App.acoes.entrarDemo = ({ id }) => { if (App.tentar(() => estado.entrar(id)).ok) irParaPainel(); };
  document.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (App.validar(e.target) && App.tentar(() => estado.entrarComEmail(e.target.elements.email.value)).ok) irParaPainel();
  });
})(globalThis.App ??= {});
