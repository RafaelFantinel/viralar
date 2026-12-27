// Dados fictícios de demonstração. Datas são relativas ao momento da criação, para a demo não envelhecer.
// Organizações, pessoas e números são inventados; as fotos são do Unsplash.
import { VERSAO_PRIVACIDADE } from "@/domain/privacidade";
import { DIA } from "@/domain/rotulos";
import type {
  Animal, Convivio, DadosDaRede, Energia, Especie, Etapa, Experiencia, HistoricoAdocoes, Lar, Moradia, Movimentacao, Nivel,
  Notificacao, Organizacao, Perfil, Porte, Sexo, Solicitacao, Status, TipoOrganizacao,
} from "@/domain/tipos";
import { MARCA_PESSOA } from "@/domain/pessoas";

type OrganizacaoInicial = Omit<Organizacao, "nivelPadrao" | "canais" | "tipo"> & { tipo: TipoOrganizacao };

const ORGANIZACOES: OrganizacaoInicial[] = [
    { id: 'focinho', nome: 'ONG Focinho Livre', tipo: 'ong', responsavel: 'Marina Prado', cidade: 'Campinas', uf: 'SP', cor: '#2a6fdb', email: 'contato@focinholivre.example', telefone: '(19) 90000-0101', sobre: 'Resgate e reabilitação de cães e gatos na região do Campo Grande, com sede própria para vinte animais.' },
    { id: 'dora', nome: 'Dora Meireles', tipo: 'protetor', responsavel: 'Dora Meireles', cidade: 'Valinhos', uf: 'SP', cor: '#c98500', email: 'dora@protetora.example', telefone: '(19) 90000-0202', sobre: 'Protetora independente. Cuida principalmente de gatos resgatados, em casa e com lares de apoio.' },
    { id: 'caio', nome: 'Caio Brandão', tipo: 'protetor', responsavel: 'Caio Brandão', cidade: 'Jundiaí', uf: 'SP', cor: '#0f9372', email: 'caio@protetor.example', telefone: '(11) 90000-0303', sobre: 'Protetor independente. Resgata cães abandonados em estradas e trabalha só com lares temporários.' },
  ];

type LarInicial = Omit<Lar, "disponivelAte" | "aceita"> & { aceita: Especie[]; diasAte: number | null };

const LARES: LarInicial[] = [
    { id: 'l1', orgId: 'focinho', nome: 'Helena Sato', bairro: 'Taquaral', cidade: 'Campinas', telefone: '(19) 90000-1101', capacidade: 3, aceita: ['cao', 'gato'], diasAte: 9, ativo: true, obs: 'Casa com quintal murado. Prefere filhotes.' },
    { id: 'l2', orgId: 'focinho', nome: 'Rogério Lima', bairro: 'Barão Geraldo', cidade: 'Campinas', telefone: '(19) 90000-1102', capacidade: 3, aceita: ['cao'], diasAte: 62, ativo: true, obs: 'Consegue dar remédio e levar ao veterinário.' },
    { id: 'l3', orgId: 'focinho', nome: 'Bia e Jonas Teles', bairro: 'Cambuí', cidade: 'Campinas', telefone: '(19) 90000-1103', capacidade: 2, aceita: ['gato'], diasAte: 40, ativo: true, obs: 'Apartamento telado.' },
    { id: 'l4', orgId: 'focinho', nome: 'Sílvia Nogueira', bairro: 'Centro', cidade: 'Sumaré', telefone: '(19) 90000-1104', capacidade: 1, aceita: ['cao', 'gato'], diasAte: null, ativo: false, obs: 'Em viagem até o mês que vem.' },
    { id: 'l5', orgId: 'dora', nome: 'Casa da Dora', bairro: 'Vila Santana', cidade: 'Valinhos', telefone: '(19) 90000-0202', capacidade: 6, aceita: ['cao', 'gato'], diasAte: null, ativo: true, obs: 'Quarto separado para quarentena.' },
    { id: 'l6', orgId: 'dora', nome: 'Paulo Reis', bairro: 'Jardim Pinheiros', cidade: 'Valinhos', telefone: '(19) 90000-1202', capacidade: 3, aceita: ['gato'], diasAte: 25, ativo: true, obs: '' },
    { id: 'l7', orgId: 'caio', nome: 'Sítio da Vera', bairro: 'Caxambu', cidade: 'Jundiaí', telefone: '(11) 90000-1301', capacidade: 8, aceita: ['cao'], diasAte: 90, ativo: true, obs: 'Canis cobertos e área cercada.' },
    { id: 'l8', orgId: 'caio', nome: 'Luan Freitas', bairro: 'Anhangabaú', cidade: 'Jundiaí', telefone: '(11) 90000-1302', capacidade: 5, aceita: ['cao', 'gato'], diasAte: 6, ativo: true, obs: 'Fica em casa o dia todo.' },
    { id: 'l9', orgId: 'caio', nome: 'Amanda Couto', bairro: 'Centro', cidade: 'Várzea Paulista', telefone: '(11) 90000-1303', capacidade: 6, aceita: ['gato', 'cao'], diasAte: 45, ativo: true, obs: '' },
  ];

// foto|org|nome|espécie|sexo|porte|meses|raça|energia 1-3|crianças|cães|gatos|horas sozinho|quintal|experiência 0-2|dias na rede|status|nível|lar|história
// Convívio: s = sim, n = não, ? = ainda não testado
const TABELA_ANIMAIS = `
06|focinho|Sushi|cao|M|medio|30|SRD|3|s|s|?|6|s|0|41|disponivel|vitrine|l1|Foi encontrado no estacionamento de um mercado, já cumprimentando todo mundo. Passeia bem na guia e aprendeu a sentar em dois dias.
10|focinho|Pingo|cao|M|medio|36|Mestiço de border collie|3|s|s|n|4|s|1|18|disponivel|vitrine||Precisa de gente ativa. Gasta energia correndo e depois dorme no pé de quem estiver por perto. Corre atrás de gatos.
13|focinho|Paçoca|cao|M|medio|4|SRD|3|s|s|s|4|n|0|22|reservado|vitrine|l1|Filhote da ninhada resgatada em outubro. Já toma as vacinas da fase e usa tapete higiênico na maioria das vezes.
21|focinho|Tonha|cao|F|grande|84|Mestiça de labrador|1|s|s|s|8|n|0|196|disponivel|vitrine||Está há mais de seis meses esperando. É tranquila, adora colo mesmo com 28 quilos e convive com todo mundo.
33|focinho|Biscoito|cao|M|medio|28|Mestiço de beagle|2|s|s|s|6|n|0|12|disponivel|vitrine|l2|Late pouco e come muito. Já morou em apartamento e se adapta fácil a rotina de quem trabalha fora.
35|focinho|Canela|cao|F|medio|48|SRD|2|s|s|?|6|s|0|73|disponivel|vitrine||Chegou desconfiada e hoje pede carinho encostando a cabeça na perna. Gosta de caminhada longa no fim do dia.
41|focinho|Barão|cao|M|grande|96|Mestiço de golden|1|s|s|s|8|n|0|154|disponivel|vitrine||Perdeu a família por mudança de cidade. Idoso saudável, faz acompanhamento de articulação uma vez por ano.
43|focinho|Faísca|cao|F|pequeno|20|SRD|3|n|s|n|4|n|1|35|disponivel|vitrine|l2|Esperta e rápida. Prefere uma casa só com adultos, porque se assusta com movimento brusco de criança.
45|focinho|Lobo|cao|M|grande|60|Mestiço de husky|3|?|n|n|4|s|2|28|tratamento|vitrine||Em tratamento de pele, com alta prevista para as próximas semanas. Precisa de tutor com experiência.
56|focinho|Urso|cao|M|grande|40|Mestiço de pastor|2|s|?|n|6|s|2|88|disponivel|vitrine||Leal e atento. Vai muito bem com quem já teve cão de guarda e consegue manter uma rotina de treino.
57|focinho|Nina|cao|F|medio|5|SRD|2|s|s|s|4|n|0|48|adotado|vitrine||Filhote dócil, adotada por uma família de Campinas.
65|focinho|Caramelo|cao|M|medio|33|SRD|2|s|s|s|8|n|0|61|disponivel|vitrine||O caramelo que todo mundo conhece. Morava em um posto de gasolina e era cuidado pelos frentistas.
05|focinho|Neve|gato|F|pequeno|30|Mestiça de siamês|1|s|n|s|8|n|0|52|disponivel|vitrine|l3|Calma e silenciosa. Fica horas na janela e gosta de ser a única dona da poltrona.
17|focinho|Fred|gato|M|medio|42|SRD|1|s|s|s|8|n|0|117|disponivel|vitrine||Gato de recepção: recebe toda visita da sede e sobe no balcão para acompanhar a conversa.
22|focinho|Mingau|gato|M|medio|54|SRD|1|s|s|s|10|n|0|139|disponivel|vitrine||Dorme em qualquer lugar com sol. FIV e FeLV negativos, castrado e muito sossegado.
25|focinho|Pipoca|gato|F|pequeno|4|SRD|3|s|s|s|4|n|0|15|disponivel|vitrine|l1|Brinca com tudo o que se mexe. Vai melhor em casa com outro gato ou com alguém por perto durante o dia.
48|focinho|Zeca|gato|M|pequeno|3|SRD|3|s|?|?|4|n|0|3|disponivel|privado||Chegou há três dias e está em quarentena. Entra na vitrine depois do exame.
49|focinho|Oliva|gato|F|medio|26|SRD|2|s|?|s|6|n|0|30|disponivel|vitrine|l3|Olhos verdes e muita curiosidade. Abre porta de armário e aprende o horário da comida em uma semana.
60|focinho|Tigre|gato|M|medio|38|SRD|2|n|n|?|8|n|1|66|disponivel|rede||Ainda arisco com estranhos. A equipe procura um lar temporário experiente antes de divulgar.
66|focinho|Sombra|gato|F|pequeno|22|SRD|1|?|n|s|8|n|1|94|disponivel|vitrine||Tímida nos primeiros dias, depois acompanha a pessoa pela casa. Precisa de paciência na chegada.
29|dora|Algodão|cao|M|pequeno|70|Mestiço de poodle|2|s|s|s|6|n|0|44|disponivel|vitrine|l5|Foi entregue por um tutor que adoeceu. Acostumado com casa pequena, colo e soneca depois do almoço.
36|dora|Fubá|cao|M|pequeno|5|Mestiço de yorkshire|3|s|s|s|4|n|0|9|disponivel|vitrine|l5|Menor da ninhada e o mais barulhento. Está aprendendo a passear.
42|dora|Pérola|cao|F|pequeno|6|SRD|2|s|s|s|4|n|0|20|disponivel|vitrine|l5|Muito apegada, não gosta de ficar sozinha. Ideal para quem trabalha de casa.
07|dora|Gaia|gato|F|medio|34|SRD|2|s|n|s|8|n|0|81|disponivel|vitrine|l5|Resgatada com os filhotes, todos já adotados. Agora é a vez dela.
09|dora|Dona Flor|gato|F|medio|110|SRD|1|s|n|s|10|n|0|210|disponivel|vitrine|l6|Tem nove anos e a rotina de uma senhora. Pede ração úmida às seis e escovação no pelo longo.
15|dora|Cenoura|gato|M|medio|16|SRD|3|s|s|s|6|n|0|33|disponivel|vitrine|l6|Deita de barriga para cima e convida para brincar. É convite de verdade.
28|dora|Cisco|gato|M|pequeno|2|SRD|2|s|?|?|2|n|1|6|tratamento|rede|l5|Ainda na mamadeira. Vai para adoção quando completar as primeiras vacinas.
44|dora|Lua|gato|F|medio|24|SRD|2|s|?|s|6|n|0|26|disponivel|vitrine|l6|Conversa o dia inteiro. Mia para chegar, para sair e para avisar que a porta está fechada.
64|dora|Marfim|gato|M|medio|50|SRD de pelo longo|1|s|n|s|8|n|0|102|disponivel|vitrine|l5|Elegante e discreto. Precisa de escovação três vezes por semana.
26|caio|Maré|cao|F|medio|40|SRD|3|s|s|?|4|s|1|55|disponivel|vitrine|l7|Resgatada na beira da estrada. Ama água e já aprendeu a buscar bolinha dentro do lago do sítio.
31|caio|Orelha|cao|M|pequeno|4|SRD|3|s|s|s|4|n|0|11|disponivel|vitrine|l8|O nome se explica sozinho. Filhote brincalhão, com as duas primeiras vacinas em dia.
39|caio|Tulipa|cao|F|medio|14|Mestiça de golden|2|s|s|s|6|n|0|37|disponivel|vitrine|l7|Carrega coisas na boca o dia todo e entrega de presente para quem chega.
40|caio|Sol|cao|F|grande|52|Mestiça de golden|2|s|s|s|6|s|0|68|disponivel|vitrine|l7|Companheira de caminhada e de sofá. Muito paciente com crianças pequenas.
50|caio|Farofa|cao|M|medio|6|SRD|3|s|s|s|4|s|0|57|adotado|vitrine||Correu tanto no dia da visita que conquistou a família.
53|caio|Chico|cao|M|medio|45|Mestiço de pastor australiano|3|s|s|n|4|s|1|79|disponivel|vitrine|l7|Inteligente e cheio de energia. Já sabe sentar, deitar e esperar.
54|caio|Amora|cao|F|medio|5|SRD|3|s|s|s|4|n|0|14|disponivel|vitrine|l8|Filhote curiosa, aprendendo a dormir a noite inteira.
55|caio|Mel|cao|F|pequeno|31|Mestiça de cocker|2|s|s|s|6|n|0|24|disponivel|vitrine|l9|Rola na grama, na cama e no tapete. Convive com gatos no lar temporário.
63|caio|Bento|cao|M|medio|4|SRD|3|s|s|?|4|s|0|8|disponivel|vitrine|l8|Um olho de cada tom. Está no período das vacinas e já pode ser reservado.
16|caio|Lili|gato|F|medio|29|SRD|1|s|s|s|8|n|0|49|disponivel|vitrine|l9|Fecha os olhos assim que alguém faz carinho no queixo.
38|caio|Chumbo|gato|M|grande|66|SRD|1|s|s|s|10|n|0|128|disponivel|vitrine|l9|Pesado, manso e observador. Está de dieta e indo muito bem.
46|caio|Ravi|gato|M|medio|19|SRD|3|?|?|n|6|n|1|21|disponivel|rede|l9|Muito ativo. Caio procura um protetor com experiência para ajudar na socialização.
47|caio|Leôncio|gato|M|grande|44|SRD de pelo longo|2|s|s|s|8|n|0|92|disponivel|vitrine|l9|Juba de leão e temperamento de tapete.
58|caio|Trigo|gato|M|pequeno|5|SRD|3|s|s|s|4|n|0|17|disponivel|vitrine|l8|Escala a tela da janela e depois pede ajuda para descer.`;

const CONVIVIO: Record<string, Convivio> = { s: true, n: false, "?": null };
const IDADE_CASTRACAO_MESES = 8;
const IDADE_VACINAS_MESES = 4;

function lerAnimal(linha: string, agora: number): Animal {
  const c = linha.split("|");
  const meses = Number(c[6]);
  return {
    id: `a${c[0]}`, orgId: c[1], nome: c[2], especie: c[3] as Especie, sexo: c[4] as Sexo, porte: c[5] as Porte, idadeMeses: meses, raca: c[7],
    fotos: [`/animais/${c[0]}.jpg`], energia: Number(c[8]) as Energia,
    criancas: CONVIVIO[c[9]], caes: CONVIVIO[c[10]], gatos: CONVIVIO[c[11]],
    horasSozinho: Number(c[12]), precisaQuintal: c[13] === "s", experiencia: Number(c[14]) as Experiencia,
    cadastradoEm: agora - Number(c[15]) * DIA, status: c[16] as Status, nivel: c[17] as Nivel, larId: c[18] || null, historia: c[19],
    castrado: meses >= IDADE_CASTRACAO_MESES, vacinado: meses >= IDADE_VACINAS_MESES, vermifugado: true,
  };
}

const perfil = (
  especie: Perfil["especie"], porte: Perfil["porte"], moradia: Moradia, horasSozinho: number, criancas: boolean, caes: boolean, gatos: boolean,
  energia: Energia, experiencia: Experiencia, cidade: string,
): Perfil => ({ especie, porte, moradia, horasSozinho, criancas, caes, gatos, energia, experiencia, cidade });

// animal, nome, dias atrás, etapa, perfil, mensagem
const SOLICITACOES: [string, string, number, Etapa, Perfil, string][] = [
    ['a21', 'Renata Campos', 0.2, 'nova', perfil('cao', '', 'casa_quintal', 6, true, false, false, 1, 1, 'Campinas'), 'Vi a Tonha na vitrine e meus filhos se apaixonaram. Temos quintal e minha mãe fica em casa de tarde.'],
    ['a43', 'Marcos Vieira', 0.6, 'nova', perfil('cao', 'pequeno', 'apartamento', 9, true, false, true, 2, 0, 'Campinas'), 'Gostaria de conhecer a Faísca no fim de semana.'],
    ['a17', 'Joana Furtado', 1.3, 'nova', perfil('gato', '', 'apartamento', 8, false, false, true, 1, 1, 'Valinhos'), 'Tenho uma gata de 4 anos e quero companhia para ela. Apartamento todo telado.'],
    ['a65', 'Igor Bastos', 2, 'analise', perfil('cao', 'medio', 'casa', 8, false, false, false, 2, 1, 'Campinas'), 'Trabalho fora, mas volto para o almoço. Sempre tive cachorro na casa dos meus pais.'],
    ['a65', 'Família Yamada', 3, 'analise', perfil('cao', '', 'casa_quintal', 4, true, true, false, 2, 2, 'Sumaré'), 'Já temos uma cachorra castrada de 5 anos. Podemos levar para eles se conhecerem.'],
    ['a10', 'Tainá Rocha', 4, 'analise', perfil('cao', '', 'casa_quintal', 4, false, true, false, 3, 2, 'Paulínia'), 'Corro todos os dias e procuro um parceiro.'],
    ['a13', 'Lucas e Priscila Melo', 6, 'visita', perfil('cao', '', 'apartamento', 4, false, false, false, 3, 1, 'Campinas'), 'Trabalhamos em casa em dias alternados, ele nunca ficaria sozinho o dia todo.'],
    ['a22', 'Cecília Amaral', 5, 'visita', perfil('gato', '', 'apartamento', 9, false, false, false, 1, 1, 'Campinas'), 'Moro sozinha e queria um gato adulto e calmo.'],
    ['a57', 'Família Duarte', 16, 'adotada', perfil('cao', '', 'casa_quintal', 4, true, false, false, 2, 1, 'Campinas'), 'A Nina seria nossa primeira cachorra juntos.'],
    ['a56', 'Otávio Pires', 12, 'encerrada', perfil('cao', 'grande', 'apartamento', 10, true, true, true, 1, 0, 'Campinas'), 'Quero um cachorro grande para apartamento.'],
    ['a09', 'Vânia Lopes', 0.8, 'nova', perfil('gato', '', 'casa', 6, false, false, false, 1, 2, 'Valinhos'), 'Prefiro gatos idosos. A minha faleceu no ano passado com 17 anos.'],
    ['a15', 'Pedro Antunes', 2.5, 'analise', perfil('gato', '', 'apartamento', 6, true, false, true, 3, 1, 'Vinhedo'), 'Meu filho tem 8 anos e nosso gato é jovem também.'],
    ['a40', 'Sandra Moreira', 1, 'nova', perfil('cao', 'grande', 'casa_quintal', 5, true, false, false, 2, 1, 'Jundiaí'), 'Temos duas crianças, de 3 e 6 anos.'],
    ['a55', 'Diego Nunes', 3.4, 'visita', perfil('cao', 'pequeno', 'apartamento', 6, false, false, true, 2, 1, 'Jundiaí'), 'Tenho um gato e soube que a Mel já convive com gatos.'],
    ['a50', 'Família Peixoto', 14, 'adotada', perfil('cao', '', 'casa_quintal', 4, true, true, false, 3, 1, 'Itupeva'), 'O Farofa correu direto para os meninos.'],
  ];

// Quem quis falar só do animal que pediu: não entra na compatibilidade cruzada.
const SO_O_ANIMAL_PEDIDO = ["Marcos Vieira", "Tainá Rocha", "Diego Nunes"];

function criarSolicitacoes(animais: Animal[], agora: number): Solicitacao[] {
  return SOLICITACOES.map(([animalId, nome, dias, etapa, dadosPerfil, mensagem], i) => ({
    id: `s${i + 1}`, animalId, orgId: animais.find((a) => a.id === animalId)!.orgId, nome,
    email: `interessado${i + 1}@email.example`, telefone: `(19) 90000-2${String(i + 1).padStart(3, "0")}`,
    criadaEm: Math.round(agora - dias * DIA), etapa, perfil: dadosPerfil, mensagem,
    motivo: etapa === "encerrada" ? "Perfil não combina com o animal" : "", anotacoes: "",
    outrosAnimais: !SO_O_ANIMAL_PEDIDO.includes(nome), privacidade: { versao: VERSAO_PRIVACIDADE, em: Math.round(agora - dias * DIA) },
    encerradaEm: etapa === "encerrada" ? Math.round(agora - dias * DIA) : null,
  }));
}

function criarMovimentacoes(animais: Animal[], lares: Lar[], agora: number): Movimentacao[] {
  const movimentos: Omit<Movimentacao, "id">[] = animais.flatMap((animal) => {
    const base = { orgId: animal.orgId, animalId: animal.id };
    const lar = lares.find((l) => l.id === animal.larId);
    const lista: Omit<Movimentacao, "id">[] = [{ ...base, tipo: "entrada", texto: `${animal.nome} entrou no cadastro`, data: animal.cadastradoEm }];
    if (lar) lista.push({ ...base, tipo: "lar", texto: `Foi para o lar de ${MARCA_PESSOA}`, pessoaId: lar.id, data: animal.cadastradoEm + 1.5 * DIA });
    if (animal.nivel !== "privado") lista.push({ ...base, tipo: "compartilhamento", texto: `Compartilhamento definido como ${animal.nivel === "rede" ? "Rede" : "Vitrine pública"}`, data: animal.cadastradoEm + 2 * DIA });
    return lista;
  });
  movimentos.push(
    { orgId: "focinho", animalId: "a45", tipo: "status", texto: "Status mudou de Disponível para Em tratamento", data: agora - 5 * DIA },
    { orgId: "focinho", animalId: "a13", tipo: "status", texto: "Status mudou de Disponível para Reservado", data: agora - 1.1 * DIA },
    { orgId: "focinho", animalId: "a57", tipo: "adocao", texto: `Adoção registrada para ${MARCA_PESSOA}`, pessoaId: "s9", data: agora - 9 * DIA },
    { orgId: "caio", animalId: "a50", tipo: "adocao", texto: `Adoção registrada para ${MARCA_PESSOA}`, pessoaId: "s15", data: agora - 8 * DIA },
  );
  return movimentos.filter((m) => m.data <= agora).map((m, i) => ({ id: `m${i + 1}`, ...m }));
}

function criarNotificacoes(agora: number): Notificacao[] {
  const lista: Omit<Notificacao, "id">[] = [
    { orgId: "focinho", tipo: "interesse", texto: `${MARCA_PESSOA} quer adotar Tonha`, pessoaId: "s1", detalhe: "", link: "/painel/interessados/s1", data: agora - 0.2 * DIA, lida: false },
    { orgId: "focinho", tipo: "interesse", texto: `${MARCA_PESSOA} quer adotar Faísca`, pessoaId: "s2", detalhe: "", link: "/painel/interessados/s2", data: agora - 0.6 * DIA, lida: false },
    { orgId: "focinho", tipo: "rede", texto: "Dora Meireles ofereceu lar temporário para Tigre", detalhe: "Tenho uma vaga a partir de segunda e experiência com gatos ariscos.", link: "/painel/animais/a60", data: agora - 1.4 * DIA, lida: false },
    { orgId: "focinho", tipo: "interesse", texto: `${MARCA_PESSOA} quer adotar Fred`, pessoaId: "s3", detalhe: "", link: "/painel/interessados/s3", data: agora - 1.3 * DIA, lida: true },
    { orgId: "dora", tipo: "interesse", texto: `${MARCA_PESSOA} quer adotar Dona Flor`, pessoaId: "s11", detalhe: "", link: "/painel/interessados/s11", data: agora - 0.8 * DIA, lida: false },
    { orgId: "caio", tipo: "interesse", texto: `${MARCA_PESSOA} quer adotar Sol`, pessoaId: "s13", detalhe: "", link: "/painel/interessados/s13", data: agora - 1 * DIA, lida: false },
  ];
  return lista.map((n, i) => ({ id: `n${i + 1}`, ...n }));
}

// Meses anteriores ao atual, do mais antigo ao mais recente. O mês atual vem das adoções registradas.
const HISTORICO_ADOCOES: Record<string, HistoricoAdocoes> = {
  focinho: { adocoes: [3, 4, 3, 5, 6], diasMedios: 58 },
  dora: { adocoes: [1, 2, 2, 1, 3], diasMedios: 71 },
  caio: { adocoes: [2, 1, 3, 4, 4], diasMedios: 46 },
};

export function criarDadosIniciais(agora = Date.now()): DadosDaRede {
  const organizacoes: Organizacao[] = ORGANIZACOES.map((org) => ({ nivelPadrao: "vitrine", canais: { painel: true, email: true, whatsapp: false }, ...org }));
  const animais = TABELA_ANIMAIS.trim().split("\n").map((linha) => lerAnimal(linha, agora));
  const lares: Lar[] = LARES.map(({ diasAte, ...lar }) => ({ ...lar, disponivelAte: diasAte === null ? null : agora + diasAte * DIA }));
  return {
    organizacoes, animais, lares,
    solicitacoes: criarSolicitacoes(animais, agora),
    movimentacoes: criarMovimentacoes(animais, lares, agora),
    notificacoes: criarNotificacoes(agora),
    adocoes: [
      { id: "ad1", orgId: "focinho", animalId: "a57", solicitacaoId: "s9", adotante: "Família Duarte", cidade: "Campinas", data: agora - 9 * DIA, observacoes: "Termo assinado na sede. Retorno em 30 dias." },
      { id: "ad2", orgId: "caio", animalId: "a50", solicitacaoId: "s15", adotante: "Família Peixoto", cidade: "Itupeva", data: agora - 8 * DIA, observacoes: "" },
    ],
    historicoAdocoes: structuredClone(HISTORICO_ADOCOES),
    favoritos: [], sessao: null,
  };
}
