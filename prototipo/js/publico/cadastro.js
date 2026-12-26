(function (App) {
  const { html, icone, estado } = App;
  App.conteudo.innerHTML = html`<div class="limite pagina estreita">
    <form class="formulario" novalidate>
      <header><h1>Criar o ambiente da sua organização</h1><p class="suave">Seus animais, lares e interessados ficam separados dos das outras. Você decide o que vai para a rede.</p></header>
      <section><h2>Quem resgata</h2>
        <fieldset class="campo"><legend>Tipo de conta</legend><div class="cartoes-opcao">
          <label class="opcao-cartao"><input type="radio" name="tipo" value="ong" required checked>${icone('building-2')}<span><strong>ONG ou abrigo</strong><small>Tem equipe ou sede</small></span></label>
          <label class="opcao-cartao"><input type="radio" name="tipo" value="protetor">${icone('user')}<span><strong>Protetor independente</strong><small>Resgata por conta própria</small></span></label></div></fieldset>
        <div class="grade-campos">
          <div class="campo largo"><label for="nome">Nome que aparece na vitrine</label><input id="nome" name="nome" required minlength="3" maxlength="80" data-vazio="Informe o nome da organização ou o seu."></div>
          <div class="campo largo"><label for="responsavel">Pessoa responsável</label><input id="responsavel" name="responsavel" autocomplete="name" required maxlength="120" data-vazio="Informe quem responde pela conta."></div>
          <div class="campo"><label for="cidade">Cidade</label><input id="cidade" name="cidade" autocomplete="address-level2" required maxlength="80" data-vazio="Informe a cidade."></div>
          <div class="campo"><label for="uf">Estado (sigla)</label><input id="uf" name="uf" autocomplete="address-level1" required maxlength="2" pattern="[A-Za-z]{2}" title="Use a sigla, como SP." data-vazio="Informe a sigla do estado."></div>
          <div class="campo"><label for="telefone">WhatsApp</label><input id="telefone" name="telefone" type="tel" autocomplete="tel" required pattern="[\\d\\s\\(\\)\\+\\-]{10,20}" title="Use DDD e número, como (19) 91234-5678." data-vazio="Informe um número com DDD."></div>
          <div class="campo"><label for="email">E-mail de acesso</label><input id="email" name="email" type="email" autocomplete="email" required maxlength="160" data-vazio="Informe um e-mail."></div>
        </div></section>
      <section><h2>Compartilhamento padrão</h2><p class="suave">Vale para novos cadastros. Dá para mudar em cada animal quando quiser.</p>
        <fieldset class="campo"><legend class="so-leitor">Compartilhamento padrão</legend><div class="cartoes-opcao tres">${Object.entries(App.NIVEIS).map(([valor, n]) => html`<label class="opcao-cartao"><input type="radio" name="nivelPadrao" value="${valor}" ${valor === 'vitrine' && 'checked'}>${icone(n.icone)}<span><strong>${n.rotulo}</strong><small>${n.resumo}</small></span></label>`)}</div></fieldset></section>
      <button class="botao primario">Criar ambiente</button>
      <p class="suave menor">Demonstração: os dados ficam só neste navegador. Já tem conta? <a href="entrar.html">Entrar</a></p>
    </form></div>`;

  document.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!App.validar(e.target)) return;
    const campos = Object.fromEntries([...new FormData(e.target)].map(([chave, valor]) => [chave, valor.trim()]));
    campos.uf = campos.uf.toUpperCase();
    if (App.tentar(() => estado.cadastrarOrganizacao(campos)).ok) location.href = 'painel.html';
  });
})(globalThis.App ??= {});
