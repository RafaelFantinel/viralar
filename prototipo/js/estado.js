// Estado da demo: persiste em localStorage e aplica o isolamento entre organizações.
// Na versão real, este papel é do Supabase (Auth + RLS).
(function (App) {
  const CHAVE = 'viralar:v1';
  const CORES_NOVAS_ORGS = ['#7b3fa0', '#c2387f', '#5b6b8c'];

  class ErroDeUso extends Error {}

  App.criarEstado = function criarEstado(armazenamento, relogio = Date.now) {
    let dados = carregar();

    function carregar() {
      try {
        const salvo = armazenamento.getItem(CHAVE);
        if (salvo) return JSON.parse(salvo);
      } catch (erro) {
        console.warn('Estado salvo ilegível; recriando a demonstração.', erro);
      }
      return App.criarDadosIniciais(relogio());
    }

    function gravar(novosDados) {
      try {
        armazenamento.setItem(CHAVE, JSON.stringify(novosDados));
      } catch (erro) {
        console.error('Falha ao gravar', erro);
        throw new ErroDeUso('Não há espaço para salvar neste navegador. Remova alguma foto e tente de novo.');
      }
      dados = novosDados;
    }

    // Trabalha em uma cópia: se algo falhar no meio, o estado anterior continua íntegro.
    function alterar(operacao) {
      const rascunho = structuredClone(dados);
      const resultado = operacao(rascunho);
      gravar(rascunho);
      return resultado;
    }

    const novoId = (prefixo) => `${prefixo}${relogio().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

    function orgLogada() {
      if (!dados.sessao) throw new ErroDeUso('Entre na sua conta para continuar.');
      return dados.sessao;
    }

    function buscarProprio(rascunho, colecao, id) {
      const orgId = orgLogada();
      const item = rascunho[colecao].find((i) => i.id === id && i.orgId === orgId);
      if (!item) throw new ErroDeUso('Este registro não existe no seu ambiente.');
      return item;
    }

    function movimentar(rascunho, animal, tipo, texto) {
      rascunho.movimentacoes.push({ id: novoId('m'), orgId: animal.orgId, animalId: animal.id, tipo, texto, data: relogio() });
    }

    function notificar(rascunho, orgId, tipo, texto, link, detalhe = '') {
      rascunho.notificacoes.push({ id: novoId('n'), orgId, tipo, texto, detalhe, link, data: relogio(), lida: false });
    }

    const proprios = (colecao) => dados[colecao].filter((i) => i.orgId === dados.sessao);
    const organizacao = (id) => dados.organizacoes.find((o) => o.id === id);

    const consultas = {
      dados: () => dados,
      organizacao,
      orgAtual: () => organizacao(dados.sessao),
      meus: proprios,
      vitrine: () => dados.animais.filter(App.estaNaVitrine),
      animalVisivel: (id, orgId = null) => dados.animais.find((a) => a.id === id && App.podeVer(a, orgId)),
      animaisDaRede: () => dados.animais.filter((a) => a.orgId !== dados.sessao && App.podeVer(a, dados.sessao)),
      solicitacoesAbertas: () => proprios('solicitacoes').filter((s) => App.ETAPAS_ABERTAS.includes(s.etapa)),
      compatibilidade: (perfil, animal) => App.calcularCompatibilidade(perfil, animal, organizacao(animal.orgId).cidade),
      // Só números agregados saem daqui: nenhum dado de interessado cruza o limite da organização.
      indicadores: () => App.indicadoresDaRede(dados, relogio()),
    };

    const sessao = {
      entrar(orgId) {
        if (!organizacao(orgId)) throw new ErroDeUso('Conta não encontrada.');
        alterar((r) => { r.sessao = orgId; });
      },
      entrarComEmail(email) {
        const org = dados.organizacoes.find((o) => App.normalizar(o.email) === App.normalizar(email));
        if (!org) throw new ErroDeUso('Não encontramos uma conta com este e-mail. Confira o endereço ou crie uma conta.');
        sessao.entrar(org.id);
      },
      sair: () => alterar((r) => { r.sessao = null; }),
      cadastrarOrganizacao(campos) {
        if (dados.organizacoes.some((o) => App.normalizar(o.email) === App.normalizar(campos.email))) {
          throw new ErroDeUso('Já existe uma conta com este e-mail. Entre com ela ou use outro endereço.');
        }
        alterar((r) => {
          const id = novoId('o');
          const cor = CORES_NOVAS_ORGS[(r.organizacoes.length - 3) % CORES_NOVAS_ORGS.length];
          r.organizacoes.push({ id, cor, sobre: '', canais: { painel: true, email: true, whatsapp: false }, ...campos });
          r.sessao = id;
        });
      },
      salvarOrganizacao: (campos) => alterar((r) => { Object.assign(r.organizacoes.find((o) => o.id === orgLogada()), campos); }),
      recomecar() {
        gravar({ ...App.criarDadosIniciais(relogio()), sessao: null });
      },
    };

    const animais = {
      salvarAnimal(campos, id = null) {
        return alterar((r) => {
          if (id) {
            const animal = Object.assign(buscarProprio(r, 'animais', id), campos);
            movimentar(r, animal, 'edicao', 'Cadastro atualizado');
            return id;
          }
          const animal = { ...campos, id: novoId('a'), orgId: orgLogada(), larId: null, cadastradoEm: relogio() };
          r.animais.push(animal);
          movimentar(r, animal, 'entrada', `${animal.nome} entrou no cadastro`);
          return animal.id;
        });
      },
      mudarStatus(id, status) {
        alterar((r) => {
          const animal = buscarProprio(r, 'animais', id);
          if (status === 'adotado' || animal.status === 'adotado') throw new ErroDeUso('Use o registro de adoção ou de devolução para isso.');
          movimentar(r, animal, 'status', `Status mudou de ${App.STATUS[animal.status]} para ${App.STATUS[status]}`);
          animal.status = status;
        });
      },
      mudarNivel(id, nivel) {
        alterar((r) => {
          const animal = buscarProprio(r, 'animais', id);
          animal.nivel = nivel;
          movimentar(r, animal, 'compartilhamento', `Compartilhamento definido como ${App.NIVEIS[nivel].rotulo}`);
        });
      },
      moverParaLar(id, larId) {
        alterar((r) => {
          const animal = buscarProprio(r, 'animais', id);
          const lar = larId ? buscarProprio(r, 'lares', larId) : null;
          const impedimento = lar && App.motivoParaNaoReceber(lar, animal, r.animais);
          if (impedimento) throw new ErroDeUso(`${lar.nome} não pode receber ${animal.nome}: ${impedimento.toLowerCase()}.`);
          animal.larId = larId || null;
          movimentar(r, animal, 'lar', lar ? `Foi para o lar de ${lar.nome}` : 'Voltou para a sede');
        });
      },
      excluirAnimal(id) {
        alterar((r) => {
          buscarProprio(r, 'animais', id);
          for (const colecao of ['solicitacoes', 'movimentacoes', 'adocoes']) r[colecao] = r[colecao].filter((i) => i.animalId !== id);
          r.animais = r.animais.filter((a) => a.id !== id);
          r.notificacoes = r.notificacoes.filter((n) => n.link !== `#/animais/${id}` && (!n.link.startsWith('#/interessados/') || r.solicitacoes.some((s) => n.link.endsWith(`/${s.id}`))));
        });
      },
      salvarLar(campos, id = null) {
        alterar((r) => {
          if (id) Object.assign(buscarProprio(r, 'lares', id), campos);
          else r.lares.push({ ...campos, id: novoId('l'), orgId: orgLogada() });
        });
      },
    };

    const adocao = {
      enviarInteresse(animalId, campos) {
        return alterar((r) => {
          const animal = r.animais.find((a) => a.id === animalId);
          if (!animal || !App.estaNaVitrine(animal)) throw new ErroDeUso('Este animal não está mais disponível para adoção.');
          const repetida = r.solicitacoes.some((s) => s.animalId === animalId && App.ETAPAS_ABERTAS.includes(s.etapa) && App.normalizar(s.email) === App.normalizar(campos.email));
          if (repetida) throw new ErroDeUso(`Você já enviou interesse por ${animal.nome}. A organização vai responder pelo contato informado.`);
          const solicitacao = { ...campos, id: novoId('s'), animalId, orgId: animal.orgId, etapa: 'nova', criadaEm: relogio(), motivo: '', anotacoes: '' };
          r.solicitacoes.push(solicitacao);
          const { nota } = App.calcularCompatibilidade(campos.perfil, animal, organizacao(animal.orgId).cidade);
          notificar(r, animal.orgId, 'interesse', `${campos.nome} quer adotar ${animal.nome}`, `#/interessados/${solicitacao.id}`, `Compatibilidade de ${nota}%`);
          return solicitacao.id;
        });
      },
      moverSolicitacao(id, etapa) {
        alterar((r) => {
          const solicitacao = buscarProprio(r, 'solicitacoes', id);
          if (!App.ETAPAS_ABERTAS.includes(etapa)) throw new ErroDeUso('Registre a adoção ou encerre a solicitação para concluir.');
          if (solicitacao.etapa === 'adotada') throw new ErroDeUso('Esta adoção já foi registrada.');
          const animal = r.animais.find((a) => a.id === solicitacao.animalId);
          if (animal.status === 'adotado') throw new ErroDeUso(`${animal.nome} já foi adotado.`);
          Object.assign(solicitacao, { etapa, motivo: '' });
        });
      },
      anotar: (id, anotacoes) => alterar((r) => { buscarProprio(r, 'solicitacoes', id).anotacoes = anotacoes; }),
      encerrar: (id, motivo) => alterar((r) => {
        const solicitacao = buscarProprio(r, 'solicitacoes', id);
        if (solicitacao.etapa === 'adotada') throw new ErroDeUso('Esta adoção já foi registrada.');
        Object.assign(solicitacao, { etapa: 'encerrada', motivo });
      }),
      registrarAdocao(id, { data, observacoes }) {
        return alterar((r) => {
          const solicitacao = buscarProprio(r, 'solicitacoes', id);
          const animal = buscarProprio(r, 'animais', solicitacao.animalId);
          if (animal.status === 'adotado') throw new ErroDeUso(`${animal.nome} já foi adotado.`);
          solicitacao.etapa = 'adotada';
          Object.assign(animal, { status: 'adotado', larId: null });
          const outras = r.solicitacoes.filter((s) => s.animalId === animal.id && s.id !== id && App.ETAPAS_ABERTAS.includes(s.etapa));
          outras.forEach((s) => Object.assign(s, { etapa: 'encerrada', motivo: 'Animal adotado por outra pessoa' }));
          r.adocoes.push({ id: novoId('ad'), orgId: animal.orgId, animalId: animal.id, solicitacaoId: id, adotante: solicitacao.nome, cidade: solicitacao.perfil.cidade, data, observacoes });
          movimentar(r, animal, 'adocao', `Adoção registrada para ${solicitacao.nome}`);
          return { animal, encerradas: outras.length };
        });
      },
      registrarDevolucao(adocaoId) {
        alterar((r) => {
          const registro = buscarProprio(r, 'adocoes', adocaoId);
          const animal = buscarProprio(r, 'animais', registro.animalId);
          registro.devolvidaEm = relogio();
          animal.status = 'indisponivel';
          const solicitacao = r.solicitacoes.find((s) => s.id === registro.solicitacaoId);
          if (solicitacao) Object.assign(solicitacao, { etapa: 'encerrada', motivo: 'Animal devolvido' });
          movimentar(r, animal, 'devolucao', `Devolvido por ${registro.adotante}`);
        });
      },
    };

    const rede = {
      oferecerAjuda(animalId, tipo, mensagem) {
        const origem = organizacao(orgLogada());
        const animal = consultas.animalVisivel(animalId, origem.id);
        if (!animal) throw new ErroDeUso('Este animal não está mais compartilhado com a rede.');
        alterar((r) => notificar(r, animal.orgId, 'rede', `${origem.nome} ${tipo} ${animal.nome}`, `#/animais/${animal.id}`, mensagem));
      },
      lerNotificacao: (id) => alterar((r) => { buscarProprio(r, 'notificacoes', id).lida = true; }),
      lerTodas: () => alterar((r) => { r.notificacoes.filter((n) => n.orgId === orgLogada()).forEach((n) => { n.lida = true; }); }),
      alternarFavorito(id) {
        return alterar((r) => {
          const marcado = r.favoritos.includes(id);
          r.favoritos = marcado ? r.favoritos.filter((f) => f !== id) : [...r.favoritos, id];
          return !marcado;
        });
      },
    };

    return { ...consultas, ...sessao, ...animais, ...adocao, ...rede };
  };

  App.ErroDeUso = ErroDeUso;
})(globalThis.App ??= {});
