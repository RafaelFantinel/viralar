// Regras de negócio puras: sem DOM, sem armazenamento.
(function (App) {
  const DIA = 86400000;

  const ESPECIES = { cao: 'Cão', gato: 'Gato' };
  const PORTES = { pequeno: 'Pequeno', medio: 'Médio', grande: 'Grande' };
  const SEXOS = { F: 'Fêmea', M: 'Macho' };
  const FAIXAS_IDADE = { filhote: 'Filhote (até 1 ano)', jovem: 'Jovem (1 a 3 anos)', adulto: 'Adulto (3 a 7 anos)', idoso: 'Idoso (7 anos ou mais)' };
  const ENERGIAS = { 1: 'Calma', 2: 'Moderada', 3: 'Alta' };
  const EXPERIENCIAS = { 0: 'Primeira vez', 1: 'Já teve animais', 2: 'Muita experiência' };
  const MORADIAS = { apartamento: 'Apartamento', casa: 'Casa sem quintal', casa_quintal: 'Casa com quintal' };
  const STATUS = { disponivel: 'Disponível', reservado: 'Reservado', tratamento: 'Em tratamento', indisponivel: 'Indisponível', adotado: 'Adotado' };
  const NIVEIS = {
    privado: { rotulo: 'Privado', icone: 'lock', resumo: 'Só a sua organização vê' },
    rede: { rotulo: 'Rede', icone: 'network', resumo: 'As organizações parceiras veem' },
    vitrine: { rotulo: 'Vitrine', icone: 'globe', resumo: 'Qualquer pessoa vê e pode se interessar' },
  };
  const ETAPAS = { nova: 'Novas', analise: 'Em análise', visita: 'Visita marcada', adotada: 'Adoção registrada', encerrada: 'Encerradas' };
  const ETAPAS_ABERTAS = ['nova', 'analise', 'visita'];
  const MOTIVOS_ENCERRAMENTO = ['Perfil não combina com o animal', 'Interessado desistiu', 'Sem resposta aos contatos', 'Animal adotado por outra pessoa'];
  const TETO_COM_IMPEDIMENTO = 35;
  const COMPATIBILIDADE_ALTA = 80;

  function faixaIdade(meses) {
    if (meses < 12) return 'filhote';
    if (meses < 36) return 'jovem';
    return meses < 84 ? 'adulto' : 'idoso';
  }

  function textoIdade(meses) {
    if (meses < 12) return meses === 1 ? '1 mês' : `${meses} meses`;
    const anos = Math.floor(meses / 12);
    return anos === 1 ? '1 ano' : `${anos} anos`;
  }

  const diasDesde = (data, agora = Date.now()) => Math.max(0, Math.floor((agora - data) / DIA));

  const estaNaVitrine = (animal) => animal.status === 'disponivel' && animal.nivel === 'vitrine';

  // orgId nulo representa o público sem login.
  function podeVer(animal, orgId) {
    if (orgId && animal.orgId === orgId) return true;
    if (estaNaVitrine(animal)) return true;
    return Boolean(orgId) && animal.nivel !== 'privado' && animal.status !== 'adotado';
  }

  const normalizar = (texto) => String(texto ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

  const aceita = (selecionados, valor) => !selecionados?.length || selecionados.includes(valor);

  function filtrarAnimais(animais, filtros, organizacoes) {
    const cidadeDe = Object.fromEntries(organizacoes.map((o) => [o.id, o.cidade]));
    const busca = normalizar(filtros.busca);
    return animais.filter((a) =>
      aceita(filtros.especie, a.especie) && aceita(filtros.porte, a.porte) && aceita(filtros.sexo, a.sexo)
      && aceita(filtros.idade, faixaIdade(a.idadeMeses)) && aceita(filtros.org, a.orgId)
      && aceita(filtros.cidade, cidadeDe[a.orgId]) && aceita(filtros.status, a.status) && aceita(filtros.nivel, a.nivel)
      && (filtros.convivio ?? []).every((com) => a[com] === true)
      && (!busca || normalizar(`${a.nome} ${a.raca} ${ESPECIES[a.especie]} ${cidadeDe[a.orgId]}`).includes(busca)));
  }

  function avaliarConvivio(animal, campo, quem) {
    const valor = animal[campo];
    if (valor === null) return { nota: 0.5, texto: `Convívio com ${quem} ainda não foi testado` };
    return valor
      ? { nota: 1, texto: `Convive bem com ${quem}` }
      : { nota: 0, texto: `Não convive com ${quem}, e há ${quem} na casa`, impede: true };
  }

  function avaliarEnergia(perfil, animal) {
    const distancia = Math.abs(perfil.energia - animal.energia);
    const textos = ['Ritmo de vida igual ao do animal', 'Ritmo de vida próximo ao do animal', 'Ritmo de vida oposto ao do animal'];
    return { nota: [1, 0.55, 0][distancia], texto: textos[distancia] };
  }

  function avaliarTempo(perfil, animal) {
    const horas = perfil.horasSozinho > 8 ? 'mais de 8h' : `até ${perfil.horasSozinho}h`;
    const excesso = perfil.horasSozinho - animal.horasSozinho;
    if (excesso <= 0) return { nota: 1, texto: `Ficaria ${horas} sozinho, dentro do limite de ${animal.horasSozinho}h` };
    return { nota: excesso <= 2 ? 0.5 : 0, texto: `Ficaria ${horas} sozinho, acima do limite de ${animal.horasSozinho}h` };
  }

  function avaliarMoradia(perfil, animal) {
    if (!animal.precisaQuintal) return { nota: 1, texto: 'Adapta-se a qualquer moradia' };
    if (perfil.moradia === 'casa_quintal') return { nota: 1, texto: 'Tem o quintal de que o animal precisa' };
    return { nota: perfil.moradia === 'casa' ? 0.4 : 0.1, texto: 'Precisa de quintal, e a moradia não tem' };
  }

  function avaliarExperiencia(perfil, animal) {
    const falta = animal.experiencia - perfil.experiencia;
    if (falta <= 0) return { nota: 1, texto: 'Experiência suficiente para este animal' };
    return { nota: falta === 1 ? 0.4 : 0, texto: 'Pede um tutor com mais experiência' };
  }

  const avaliarPreferencia = (igual, sim, nao) => ({ nota: igual ? 1 : 0, texto: igual ? sim : nao });

  // Critérios que não se aplicam (sem crianças, sem preferência de porte) ficam fora da média.
  function listarCriterios(perfil, animal, cidadeAnimal) {
    return [
      perfil.especie && { nome: 'Espécie', peso: 20, ...avaliarPreferencia(perfil.especie === animal.especie, 'É a espécie procurada', 'Não é a espécie procurada') },
      { nome: 'Ritmo', peso: 20, ...avaliarEnergia(perfil, animal) },
      { nome: 'Tempo sozinho', peso: 15, ...avaliarTempo(perfil, animal) },
      { nome: 'Moradia', peso: 15, ...avaliarMoradia(perfil, animal) },
      perfil.criancas && { nome: 'Crianças', peso: 15, ...avaliarConvivio(animal, 'criancas', 'crianças') },
      perfil.caes && { nome: 'Cães', peso: 12, ...avaliarConvivio(animal, 'caes', 'cães') },
      perfil.gatos && { nome: 'Gatos', peso: 12, ...avaliarConvivio(animal, 'gatos', 'gatos') },
      { nome: 'Experiência', peso: 10, ...avaliarExperiencia(perfil, animal) },
      perfil.porte && { nome: 'Porte', peso: 8, ...avaliarPreferencia(perfil.porte === animal.porte, 'É o porte procurado', 'Não é o porte procurado') },
      perfil.cidade && { nome: 'Distância', peso: 5, nota: normalizar(perfil.cidade) === normalizar(cidadeAnimal) ? 1 : 0.5, texto: normalizar(perfil.cidade) === normalizar(cidadeAnimal) ? 'Mesma cidade' : `O animal está em ${cidadeAnimal}` },
    ].filter(Boolean);
  }

  function calcularCompatibilidade(perfil, animal, cidadeAnimal) {
    const criterios = listarCriterios(perfil, animal, cidadeAnimal);
    const pesoTotal = criterios.reduce((soma, c) => soma + c.peso, 0);
    const media = Math.round((criterios.reduce((soma, c) => soma + c.nota * c.peso, 0) / pesoTotal) * 100);
    const impedimentos = criterios.filter((c) => c.impede);
    return { nota: impedimentos.length ? Math.min(media, TETO_COM_IMPEDIMENTO) : media, criterios, impedimentos };
  }

  function classificarNota(nota) {
    if (nota >= COMPATIBILIDADE_ALTA) return { rotulo: 'Alta', tom: 'verde' };
    return nota >= 60 ? { rotulo: 'Média', tom: 'ambar' } : { rotulo: 'Baixa', tom: 'vermelho' };
  }

  const ocupacaoDoLar = (lar, animais) => animais.filter((a) => a.larId === lar.id).length;

  function motivoParaNaoReceber(lar, animal, animais) {
    if (!lar.ativo) return 'Lar pausado';
    if (!lar.aceita.includes(animal.especie)) return `Não recebe ${animal.especie === 'cao' ? 'cães' : 'gatos'}`;
    if (animal.larId !== lar.id && ocupacaoDoLar(lar, animais) >= lar.capacidade) return 'Sem vaga';
    return '';
  }

  const inicioDoMes = (agora, mesesAtras = 0) => new Date(new Date(agora).getFullYear(), new Date(agora).getMonth() - mesesAtras, 1);

  function indicadoresDaRede({ organizacoes, animais, adocoes, solicitacoes, historicoAdocoes }, agora = Date.now()) {
    const mesAtual = inicioDoMes(agora).getTime();
    const series = organizacoes.map((org) => {
      const anteriores = historicoAdocoes[org.id]?.adocoes ?? [0, 0, 0, 0, 0];
      const doMes = adocoes.filter((ad) => ad.orgId === org.id && ad.data >= mesAtual).length;
      return { org, valores: [...anteriores, doMes] };
    });
    const meses = series[0].valores.map((_, i, lista) => inicioDoMes(agora, lista.length - 1 - i));
    const total = (lista) => lista.reduce((soma, n) => soma + n, 0);
    const comHistorico = organizacoes.filter((o) => historicoAdocoes[o.id]);
    const pesoDias = comHistorico.map((o) => total(historicoAdocoes[o.id].adocoes));
    const diasAteAdocao = Math.round(total(comHistorico.map((o, i) => historicoAdocoes[o.id].diasMedios * pesoDias[i])) / total(pesoDias));
    return {
      meses, series, diasAteAdocao,
      adocoesNoPeriodo: total(series.flatMap((s) => s.valores)),
      naVitrine: animais.filter(estaNaVitrine).length,
      esperandoMuito: animais.filter((a) => estaNaVitrine(a) && diasDesde(a.cadastradoEm, agora) > 90).length,
      funil: contarFunil(solicitacoes),
    };
  }

  // Cada etapa inclui quem já passou por ela; encerradas contam só como recebidas.
  function contarFunil(solicitacoes) {
    const contar = (...etapas) => solicitacoes.filter((s) => etapas.includes(s.etapa)).length;
    return [
      { rotulo: 'Recebidas', valor: solicitacoes.length },
      { rotulo: 'Analisadas', valor: contar('analise', 'visita', 'adotada') },
      { rotulo: 'Com visita', valor: contar('visita', 'adotada') },
      { rotulo: 'Adoções', valor: contar('adotada') },
    ];
  }

  Object.assign(App, {
    DIA, ESPECIES, PORTES, SEXOS, FAIXAS_IDADE, ENERGIAS, EXPERIENCIAS, MORADIAS, STATUS, NIVEIS, ETAPAS, ETAPAS_ABERTAS,
    MOTIVOS_ENCERRAMENTO, COMPATIBILIDADE_ALTA,
    faixaIdade, textoIdade, diasDesde, estaNaVitrine, podeVer, normalizar, filtrarAnimais, calcularCompatibilidade,
    classificarNota, ocupacaoDoLar, motivoParaNaoReceber, indicadoresDaRede,
  });
})(globalThis.App ??= {});
