-- Gerado por scripts/gerar-seed.ts a partir de criarDadosIniciais. Não edite à mão.
-- Dados fictícios: só para o banco local e o de homologação.

create or replace function public.recriar_dados_de_demonstracao() returns void
language plpgsql security definer set search_path = ''
as $$
begin
truncate public.organizacoes, public.organizacoes_contato, public.membros, public.lares, public.animais, public.solicitacoes, public.movimentacoes, public.notificacoes, public.adocoes, public.historico_adocoes;

insert into public.organizacoes (id, nome, tipo, cidade, uf, cor, sobre) values
  ('focinho', 'ONG Focinho Livre', 'ong', 'Campinas', 'SP', '#2a6fdb', 'Resgate e reabilitação de cães e gatos na região do Campo Grande, com sede própria para vinte animais.'),
  ('dora', 'Dora Meireles', 'protetor', 'Valinhos', 'SP', '#c98500', 'Protetora independente. Cuida principalmente de gatos resgatados, em casa e com lares de apoio.'),
  ('caio', 'Caio Brandão', 'protetor', 'Jundiaí', 'SP', '#0f9372', 'Protetor independente. Resgata cães abandonados em estradas e trabalha só com lares temporários.');

insert into public.organizacoes_contato (org_id, responsavel, email, telefone, nivel_padrao, canais) values
  ('focinho', 'Marina Prado', 'contato@focinholivre.example', '(19) 90000-0101', 'vitrine', '{"painel":true,"email":true,"whatsapp":false}'::jsonb),
  ('dora', 'Dora Meireles', 'dora@protetora.example', '(19) 90000-0202', 'vitrine', '{"painel":true,"email":true,"whatsapp":false}'::jsonb),
  ('caio', 'Caio Brandão', 'caio@protetor.example', '(11) 90000-0303', 'vitrine', '{"painel":true,"email":true,"whatsapp":false}'::jsonb);

insert into public.historico_adocoes (org_id, adocoes, dias_medios) values
  ('focinho', array[3, 4, 3, 5, 6], 58),
  ('dora', array[1, 2, 2, 1, 3], 71),
  ('caio', array[2, 1, 3, 4, 4], 46);

delete from auth.users where id not in ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000003');

insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change) values
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-8000-000000000001', 'authenticated', 'authenticated', 'contato@focinholivre.example', extensions.crypt('demonstracao-local', extensions.gen_salt('bf')), now(), '{"provider": "email", "providers": ["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-8000-000000000002', 'authenticated', 'authenticated', 'dora@protetora.example', extensions.crypt('demonstracao-local', extensions.gen_salt('bf')), now(), '{"provider": "email", "providers": ["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-8000-000000000003', 'authenticated', 'authenticated', 'caio@protetor.example', extensions.crypt('demonstracao-local', extensions.gen_salt('bf')), now(), '{"provider": "email", "providers": ["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', '', '')
on conflict (id) do update set encrypted_password = excluded.encrypted_password, email_confirmed_at = now();

insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at) values
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '{"sub":"00000000-0000-4000-8000-000000000001","email":"contato@focinholivre.example","email_verified":true}'::jsonb, 'email', now(), now(), now()),
  ('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000002', '{"sub":"00000000-0000-4000-8000-000000000002","email":"dora@protetora.example","email_verified":true}'::jsonb, 'email', now(), now(), now()),
  ('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000003', '{"sub":"00000000-0000-4000-8000-000000000003","email":"caio@protetor.example","email_verified":true}'::jsonb, 'email', now(), now(), now())
on conflict (provider_id, provider) do nothing;

insert into public.membros (usuario_id, org_id) values
  ('00000000-0000-4000-8000-000000000001', 'focinho'),
  ('00000000-0000-4000-8000-000000000002', 'dora'),
  ('00000000-0000-4000-8000-000000000003', 'caio');

insert into public.lares (id, org_id, nome, bairro, cidade, telefone, capacidade, aceita, disponivel_ate, ativo, obs) values
  ('l1', 'focinho', 'Helena Sato', 'Taquaral', 'Campinas', '(19) 90000-1101', 3, array['cao', 'gato'], now() - interval '-777600000 milliseconds', true, 'Casa com quintal murado. Prefere filhotes.'),
  ('l2', 'focinho', 'Rogério Lima', 'Barão Geraldo', 'Campinas', '(19) 90000-1102', 3, array['cao'], now() - interval '-5356800000 milliseconds', true, 'Consegue dar remédio e levar ao veterinário.'),
  ('l3', 'focinho', 'Bia e Jonas Teles', 'Cambuí', 'Campinas', '(19) 90000-1103', 2, array['gato'], now() - interval '-3456000000 milliseconds', true, 'Apartamento telado.'),
  ('l4', 'focinho', 'Sílvia Nogueira', 'Centro', 'Sumaré', '(19) 90000-1104', 1, array['cao', 'gato'], null, false, 'Em viagem até o mês que vem.'),
  ('l5', 'dora', 'Casa da Dora', 'Vila Santana', 'Valinhos', '(19) 90000-0202', 6, array['cao', 'gato'], null, true, 'Quarto separado para quarentena.'),
  ('l6', 'dora', 'Paulo Reis', 'Jardim Pinheiros', 'Valinhos', '(19) 90000-1202', 3, array['gato'], now() - interval '-2160000000 milliseconds', true, ''),
  ('l7', 'caio', 'Sítio da Vera', 'Caxambu', 'Jundiaí', '(11) 90000-1301', 8, array['cao'], now() - interval '-7776000000 milliseconds', true, 'Canis cobertos e área cercada.'),
  ('l8', 'caio', 'Luan Freitas', 'Anhangabaú', 'Jundiaí', '(11) 90000-1302', 5, array['cao', 'gato'], now() - interval '-518400000 milliseconds', true, 'Fica em casa o dia todo.'),
  ('l9', 'caio', 'Amanda Couto', 'Centro', 'Várzea Paulista', '(11) 90000-1303', 6, array['gato', 'cao'], now() - interval '-3888000000 milliseconds', true, '');

insert into public.animais (id, org_id, nome, especie, sexo, porte, idade_meses, raca, fotos, energia, criancas, caes, gatos, horas_sozinho, precisa_quintal, experiencia, cadastrado_em, status, nivel, lar_id, historia, castrado, vacinado, vermifugado) values
  ('a06', 'focinho', 'Sushi', 'cao', 'M', 'medio', 30, 'SRD', array['focinho/00000000-0000-4000-8000-000000000006.jpg'], 3, true, true, null, 6, true, 0, now() - interval '3542400000 milliseconds', 'disponivel', 'vitrine', 'l1', 'Foi encontrado no estacionamento de um mercado, já cumprimentando todo mundo. Passeia bem na guia e aprendeu a sentar em dois dias.', true, true, true),
  ('a10', 'focinho', 'Pingo', 'cao', 'M', 'medio', 36, 'Mestiço de border collie', array['focinho/00000000-0000-4000-8000-000000000010.jpg'], 3, true, true, false, 4, true, 1, now() - interval '1555200000 milliseconds', 'disponivel', 'vitrine', null, 'Precisa de gente ativa. Gasta energia correndo e depois dorme no pé de quem estiver por perto. Corre atrás de gatos.', true, true, true),
  ('a13', 'focinho', 'Paçoca', 'cao', 'M', 'medio', 4, 'SRD', array['focinho/00000000-0000-4000-8000-000000000013.jpg'], 3, true, true, true, 4, false, 0, now() - interval '1900800000 milliseconds', 'reservado', 'vitrine', 'l1', 'Filhote da ninhada resgatada em outubro. Já toma as vacinas da fase e usa tapete higiênico na maioria das vezes.', false, true, true),
  ('a21', 'focinho', 'Tonha', 'cao', 'F', 'grande', 84, 'Mestiça de labrador', array['focinho/00000000-0000-4000-8000-000000000021.jpg'], 1, true, true, true, 8, false, 0, now() - interval '16934400000 milliseconds', 'disponivel', 'vitrine', null, 'Está há mais de seis meses esperando. É tranquila, adora colo mesmo com 28 quilos e convive com todo mundo.', true, true, true),
  ('a33', 'focinho', 'Biscoito', 'cao', 'M', 'medio', 28, 'Mestiço de beagle', array['focinho/00000000-0000-4000-8000-000000000033.jpg'], 2, true, true, true, 6, false, 0, now() - interval '1036800000 milliseconds', 'disponivel', 'vitrine', 'l2', 'Late pouco e come muito. Já morou em apartamento e se adapta fácil a rotina de quem trabalha fora.', true, true, true),
  ('a35', 'focinho', 'Canela', 'cao', 'F', 'medio', 48, 'SRD', array['focinho/00000000-0000-4000-8000-000000000035.jpg'], 2, true, true, null, 6, true, 0, now() - interval '6307200000 milliseconds', 'disponivel', 'vitrine', null, 'Chegou desconfiada e hoje pede carinho encostando a cabeça na perna. Gosta de caminhada longa no fim do dia.', true, true, true),
  ('a41', 'focinho', 'Barão', 'cao', 'M', 'grande', 96, 'Mestiço de golden', array['focinho/00000000-0000-4000-8000-000000000041.jpg'], 1, true, true, true, 8, false, 0, now() - interval '13305600000 milliseconds', 'disponivel', 'vitrine', null, 'Perdeu a família por mudança de cidade. Idoso saudável, faz acompanhamento de articulação uma vez por ano.', true, true, true),
  ('a43', 'focinho', 'Faísca', 'cao', 'F', 'pequeno', 20, 'SRD', array['focinho/00000000-0000-4000-8000-000000000043.jpg'], 3, false, true, false, 4, false, 1, now() - interval '3024000000 milliseconds', 'disponivel', 'vitrine', 'l2', 'Esperta e rápida. Prefere uma casa só com adultos, porque se assusta com movimento brusco de criança.', true, true, true),
  ('a45', 'focinho', 'Lobo', 'cao', 'M', 'grande', 60, 'Mestiço de husky', array['focinho/00000000-0000-4000-8000-000000000045.jpg'], 3, null, false, false, 4, true, 2, now() - interval '2419200000 milliseconds', 'tratamento', 'vitrine', null, 'Em tratamento de pele, com alta prevista para as próximas semanas. Precisa de tutor com experiência.', true, true, true),
  ('a56', 'focinho', 'Urso', 'cao', 'M', 'grande', 40, 'Mestiço de pastor', array['focinho/00000000-0000-4000-8000-000000000056.jpg'], 2, true, null, false, 6, true, 2, now() - interval '7603200000 milliseconds', 'disponivel', 'vitrine', null, 'Leal e atento. Vai muito bem com quem já teve cão de guarda e consegue manter uma rotina de treino.', true, true, true),
  ('a57', 'focinho', 'Nina', 'cao', 'F', 'medio', 5, 'SRD', array['focinho/00000000-0000-4000-8000-000000000057.jpg'], 2, true, true, true, 4, false, 0, now() - interval '4147200000 milliseconds', 'adotado', 'vitrine', null, 'Filhote dócil, adotada por uma família de Campinas.', false, true, true),
  ('a65', 'focinho', 'Caramelo', 'cao', 'M', 'medio', 33, 'SRD', array['focinho/00000000-0000-4000-8000-000000000065.jpg'], 2, true, true, true, 8, false, 0, now() - interval '5270400000 milliseconds', 'disponivel', 'vitrine', null, 'O caramelo que todo mundo conhece. Morava em um posto de gasolina e era cuidado pelos frentistas.', true, true, true),
  ('a05', 'focinho', 'Neve', 'gato', 'F', 'pequeno', 30, 'Mestiça de siamês', array['focinho/00000000-0000-4000-8000-000000000005.jpg'], 1, true, false, true, 8, false, 0, now() - interval '4492800000 milliseconds', 'disponivel', 'vitrine', 'l3', 'Calma e silenciosa. Fica horas na janela e gosta de ser a única dona da poltrona.', true, true, true),
  ('a17', 'focinho', 'Fred', 'gato', 'M', 'medio', 42, 'SRD', array['focinho/00000000-0000-4000-8000-000000000017.jpg'], 1, true, true, true, 8, false, 0, now() - interval '10108800000 milliseconds', 'disponivel', 'vitrine', null, 'Gato de recepção: recebe toda visita da sede e sobe no balcão para acompanhar a conversa.', true, true, true),
  ('a22', 'focinho', 'Mingau', 'gato', 'M', 'medio', 54, 'SRD', array['focinho/00000000-0000-4000-8000-000000000022.jpg'], 1, true, true, true, 10, false, 0, now() - interval '12009600000 milliseconds', 'disponivel', 'vitrine', null, 'Dorme em qualquer lugar com sol. FIV e FeLV negativos, castrado e muito sossegado.', true, true, true),
  ('a25', 'focinho', 'Pipoca', 'gato', 'F', 'pequeno', 4, 'SRD', array['focinho/00000000-0000-4000-8000-000000000025.jpg'], 3, true, true, true, 4, false, 0, now() - interval '1296000000 milliseconds', 'disponivel', 'vitrine', 'l1', 'Brinca com tudo o que se mexe. Vai melhor em casa com outro gato ou com alguém por perto durante o dia.', false, true, true),
  ('a48', 'focinho', 'Zeca', 'gato', 'M', 'pequeno', 3, 'SRD', array['focinho/00000000-0000-4000-8000-000000000048.jpg'], 3, true, null, null, 4, false, 0, now() - interval '259200000 milliseconds', 'disponivel', 'privado', null, 'Chegou há três dias e está em quarentena. Entra na vitrine depois do exame.', false, false, true),
  ('a49', 'focinho', 'Oliva', 'gato', 'F', 'medio', 26, 'SRD', array['focinho/00000000-0000-4000-8000-000000000049.jpg'], 2, true, null, true, 6, false, 0, now() - interval '2592000000 milliseconds', 'disponivel', 'vitrine', 'l3', 'Olhos verdes e muita curiosidade. Abre porta de armário e aprende o horário da comida em uma semana.', true, true, true),
  ('a60', 'focinho', 'Tigre', 'gato', 'M', 'medio', 38, 'SRD', array['focinho/00000000-0000-4000-8000-000000000060.jpg'], 2, false, false, null, 8, false, 1, now() - interval '5702400000 milliseconds', 'disponivel', 'rede', null, 'Ainda arisco com estranhos. A equipe procura um lar temporário experiente antes de divulgar.', true, true, true),
  ('a66', 'focinho', 'Sombra', 'gato', 'F', 'pequeno', 22, 'SRD', array['focinho/00000000-0000-4000-8000-000000000066.jpg'], 1, null, false, true, 8, false, 1, now() - interval '8121600000 milliseconds', 'disponivel', 'vitrine', null, 'Tímida nos primeiros dias, depois acompanha a pessoa pela casa. Precisa de paciência na chegada.', true, true, true),
  ('a29', 'dora', 'Algodão', 'cao', 'M', 'pequeno', 70, 'Mestiço de poodle', array['dora/00000000-0000-4000-8000-000000000029.jpg'], 2, true, true, true, 6, false, 0, now() - interval '3801600000 milliseconds', 'disponivel', 'vitrine', 'l5', 'Foi entregue por um tutor que adoeceu. Acostumado com casa pequena, colo e soneca depois do almoço.', true, true, true),
  ('a36', 'dora', 'Fubá', 'cao', 'M', 'pequeno', 5, 'Mestiço de yorkshire', array['dora/00000000-0000-4000-8000-000000000036.jpg'], 3, true, true, true, 4, false, 0, now() - interval '777600000 milliseconds', 'disponivel', 'vitrine', 'l5', 'Menor da ninhada e o mais barulhento. Está aprendendo a passear.', false, true, true),
  ('a42', 'dora', 'Pérola', 'cao', 'F', 'pequeno', 6, 'SRD', array['dora/00000000-0000-4000-8000-000000000042.jpg'], 2, true, true, true, 4, false, 0, now() - interval '1728000000 milliseconds', 'disponivel', 'vitrine', 'l5', 'Muito apegada, não gosta de ficar sozinha. Ideal para quem trabalha de casa.', false, true, true),
  ('a07', 'dora', 'Gaia', 'gato', 'F', 'medio', 34, 'SRD', array['dora/00000000-0000-4000-8000-000000000007.jpg'], 2, true, false, true, 8, false, 0, now() - interval '6998400000 milliseconds', 'disponivel', 'vitrine', 'l5', 'Resgatada com os filhotes, todos já adotados. Agora é a vez dela.', true, true, true),
  ('a09', 'dora', 'Dona Flor', 'gato', 'F', 'medio', 110, 'SRD', array['dora/00000000-0000-4000-8000-000000000009.jpg'], 1, true, false, true, 10, false, 0, now() - interval '18144000000 milliseconds', 'disponivel', 'vitrine', 'l6', 'Tem nove anos e a rotina de uma senhora. Pede ração úmida às seis e escovação no pelo longo.', true, true, true),
  ('a15', 'dora', 'Cenoura', 'gato', 'M', 'medio', 16, 'SRD', array['dora/00000000-0000-4000-8000-000000000015.jpg'], 3, true, true, true, 6, false, 0, now() - interval '2851200000 milliseconds', 'disponivel', 'vitrine', 'l6', 'Deita de barriga para cima e convida para brincar. É convite de verdade.', true, true, true),
  ('a28', 'dora', 'Cisco', 'gato', 'M', 'pequeno', 2, 'SRD', array['dora/00000000-0000-4000-8000-000000000028.jpg'], 2, true, null, null, 2, false, 1, now() - interval '518400000 milliseconds', 'tratamento', 'rede', 'l5', 'Ainda na mamadeira. Vai para adoção quando completar as primeiras vacinas.', false, false, true),
  ('a44', 'dora', 'Lua', 'gato', 'F', 'medio', 24, 'SRD', array['dora/00000000-0000-4000-8000-000000000044.jpg'], 2, true, null, true, 6, false, 0, now() - interval '2246400000 milliseconds', 'disponivel', 'vitrine', 'l6', 'Conversa o dia inteiro. Mia para chegar, para sair e para avisar que a porta está fechada.', true, true, true),
  ('a64', 'dora', 'Marfim', 'gato', 'M', 'medio', 50, 'SRD de pelo longo', array['dora/00000000-0000-4000-8000-000000000064.jpg'], 1, true, false, true, 8, false, 0, now() - interval '8812800000 milliseconds', 'disponivel', 'vitrine', 'l5', 'Elegante e discreto. Precisa de escovação três vezes por semana.', true, true, true),
  ('a26', 'caio', 'Maré', 'cao', 'F', 'medio', 40, 'SRD', array['caio/00000000-0000-4000-8000-000000000026.jpg'], 3, true, true, null, 4, true, 1, now() - interval '4752000000 milliseconds', 'disponivel', 'vitrine', 'l7', 'Resgatada na beira da estrada. Ama água e já aprendeu a buscar bolinha dentro do lago do sítio.', true, true, true),
  ('a31', 'caio', 'Orelha', 'cao', 'M', 'pequeno', 4, 'SRD', array['caio/00000000-0000-4000-8000-000000000031.jpg'], 3, true, true, true, 4, false, 0, now() - interval '950400000 milliseconds', 'disponivel', 'vitrine', 'l8', 'O nome se explica sozinho. Filhote brincalhão, com as duas primeiras vacinas em dia.', false, true, true),
  ('a39', 'caio', 'Tulipa', 'cao', 'F', 'medio', 14, 'Mestiça de golden', array['caio/00000000-0000-4000-8000-000000000039.jpg'], 2, true, true, true, 6, false, 0, now() - interval '3196800000 milliseconds', 'disponivel', 'vitrine', 'l7', 'Carrega coisas na boca o dia todo e entrega de presente para quem chega.', true, true, true),
  ('a40', 'caio', 'Sol', 'cao', 'F', 'grande', 52, 'Mestiça de golden', array['caio/00000000-0000-4000-8000-000000000040.jpg'], 2, true, true, true, 6, true, 0, now() - interval '5875200000 milliseconds', 'disponivel', 'vitrine', 'l7', 'Companheira de caminhada e de sofá. Muito paciente com crianças pequenas.', true, true, true),
  ('a50', 'caio', 'Farofa', 'cao', 'M', 'medio', 6, 'SRD', array['caio/00000000-0000-4000-8000-000000000050.jpg'], 3, true, true, true, 4, true, 0, now() - interval '4924800000 milliseconds', 'adotado', 'vitrine', null, 'Correu tanto no dia da visita que conquistou a família.', false, true, true),
  ('a53', 'caio', 'Chico', 'cao', 'M', 'medio', 45, 'Mestiço de pastor australiano', array['caio/00000000-0000-4000-8000-000000000053.jpg'], 3, true, true, false, 4, true, 1, now() - interval '6825600000 milliseconds', 'disponivel', 'vitrine', 'l7', 'Inteligente e cheio de energia. Já sabe sentar, deitar e esperar.', true, true, true),
  ('a54', 'caio', 'Amora', 'cao', 'F', 'medio', 5, 'SRD', array['caio/00000000-0000-4000-8000-000000000054.jpg'], 3, true, true, true, 4, false, 0, now() - interval '1209600000 milliseconds', 'disponivel', 'vitrine', 'l8', 'Filhote curiosa, aprendendo a dormir a noite inteira.', false, true, true),
  ('a55', 'caio', 'Mel', 'cao', 'F', 'pequeno', 31, 'Mestiça de cocker', array['caio/00000000-0000-4000-8000-000000000055.jpg'], 2, true, true, true, 6, false, 0, now() - interval '2073600000 milliseconds', 'disponivel', 'vitrine', 'l9', 'Rola na grama, na cama e no tapete. Convive com gatos no lar temporário.', true, true, true),
  ('a63', 'caio', 'Bento', 'cao', 'M', 'medio', 4, 'SRD', array['caio/00000000-0000-4000-8000-000000000063.jpg'], 3, true, true, null, 4, true, 0, now() - interval '691200000 milliseconds', 'disponivel', 'vitrine', 'l8', 'Um olho de cada tom. Está no período das vacinas e já pode ser reservado.', false, true, true),
  ('a16', 'caio', 'Lili', 'gato', 'F', 'medio', 29, 'SRD', array['caio/00000000-0000-4000-8000-000000000016.jpg'], 1, true, true, true, 8, false, 0, now() - interval '4233600000 milliseconds', 'disponivel', 'vitrine', 'l9', 'Fecha os olhos assim que alguém faz carinho no queixo.', true, true, true),
  ('a38', 'caio', 'Chumbo', 'gato', 'M', 'grande', 66, 'SRD', array['caio/00000000-0000-4000-8000-000000000038.jpg'], 1, true, true, true, 10, false, 0, now() - interval '11059200000 milliseconds', 'disponivel', 'vitrine', 'l9', 'Pesado, manso e observador. Está de dieta e indo muito bem.', true, true, true),
  ('a46', 'caio', 'Ravi', 'gato', 'M', 'medio', 19, 'SRD', array['caio/00000000-0000-4000-8000-000000000046.jpg'], 3, null, null, false, 6, false, 1, now() - interval '1814400000 milliseconds', 'disponivel', 'rede', 'l9', 'Muito ativo. Caio procura um protetor com experiência para ajudar na socialização.', true, true, true),
  ('a47', 'caio', 'Leôncio', 'gato', 'M', 'grande', 44, 'SRD de pelo longo', array['caio/00000000-0000-4000-8000-000000000047.jpg'], 2, true, true, true, 8, false, 0, now() - interval '7948800000 milliseconds', 'disponivel', 'vitrine', 'l9', 'Juba de leão e temperamento de tapete.', true, true, true),
  ('a58', 'caio', 'Trigo', 'gato', 'M', 'pequeno', 5, 'SRD', array['caio/00000000-0000-4000-8000-000000000058.jpg'], 3, true, true, true, 4, false, 0, now() - interval '1468800000 milliseconds', 'disponivel', 'vitrine', 'l8', 'Escala a tela da janela e depois pede ajuda para descer.', false, true, true);

insert into public.solicitacoes (id, animal_id, org_id, nome, email, telefone, mensagem, perfil, etapa, criada_em, motivo, anotacoes, outros_animais, privacidade_versao, privacidade_em, encerrada_em) values
  ('s1', 'a21', 'focinho', 'Renata Campos', 'interessado1@email.example', '(19) 90000-2001', 'Vi a Tonha na vitrine e meus filhos se apaixonaram. Temos quintal e minha mãe fica em casa de tarde.', '{"especie":"cao","porte":"","moradia":"casa_quintal","horasSozinho":6,"criancas":true,"caes":false,"gatos":false,"energia":1,"experiencia":1,"cidade":"Campinas"}'::jsonb, 'nova', now() - interval '17280000 milliseconds', '', '', true, '2026-12-27', now() - interval '17280000 milliseconds', null),
  ('s2', 'a43', 'focinho', 'Marcos Vieira', 'interessado2@email.example', '(19) 90000-2002', 'Gostaria de conhecer a Faísca no fim de semana.', '{"especie":"cao","porte":"pequeno","moradia":"apartamento","horasSozinho":9,"criancas":true,"caes":false,"gatos":true,"energia":2,"experiencia":0,"cidade":"Campinas"}'::jsonb, 'nova', now() - interval '51840000 milliseconds', '', '', false, '2026-12-27', now() - interval '51840000 milliseconds', null),
  ('s3', 'a17', 'focinho', 'Joana Furtado', 'interessado3@email.example', '(19) 90000-2003', 'Tenho uma gata de 4 anos e quero companhia para ela. Apartamento todo telado.', '{"especie":"gato","porte":"","moradia":"apartamento","horasSozinho":8,"criancas":false,"caes":false,"gatos":true,"energia":1,"experiencia":1,"cidade":"Valinhos"}'::jsonb, 'nova', now() - interval '112320000 milliseconds', '', '', true, '2026-12-27', now() - interval '112320000 milliseconds', null),
  ('s4', 'a65', 'focinho', 'Igor Bastos', 'interessado4@email.example', '(19) 90000-2004', 'Trabalho fora, mas volto para o almoço. Sempre tive cachorro na casa dos meus pais.', '{"especie":"cao","porte":"medio","moradia":"casa","horasSozinho":8,"criancas":false,"caes":false,"gatos":false,"energia":2,"experiencia":1,"cidade":"Campinas"}'::jsonb, 'analise', now() - interval '172800000 milliseconds', '', '', true, '2026-12-27', now() - interval '172800000 milliseconds', null),
  ('s5', 'a65', 'focinho', 'Família Yamada', 'interessado5@email.example', '(19) 90000-2005', 'Já temos uma cachorra castrada de 5 anos. Podemos levar para eles se conhecerem.', '{"especie":"cao","porte":"","moradia":"casa_quintal","horasSozinho":4,"criancas":true,"caes":true,"gatos":false,"energia":2,"experiencia":2,"cidade":"Sumaré"}'::jsonb, 'analise', now() - interval '259200000 milliseconds', '', '', true, '2026-12-27', now() - interval '259200000 milliseconds', null),
  ('s6', 'a10', 'focinho', 'Tainá Rocha', 'interessado6@email.example', '(19) 90000-2006', 'Corro todos os dias e procuro um parceiro.', '{"especie":"cao","porte":"","moradia":"casa_quintal","horasSozinho":4,"criancas":false,"caes":true,"gatos":false,"energia":3,"experiencia":2,"cidade":"Paulínia"}'::jsonb, 'analise', now() - interval '345600000 milliseconds', '', '', false, '2026-12-27', now() - interval '345600000 milliseconds', null),
  ('s7', 'a13', 'focinho', 'Lucas e Priscila Melo', 'interessado7@email.example', '(19) 90000-2007', 'Trabalhamos em casa em dias alternados, ele nunca ficaria sozinho o dia todo.', '{"especie":"cao","porte":"","moradia":"apartamento","horasSozinho":4,"criancas":false,"caes":false,"gatos":false,"energia":3,"experiencia":1,"cidade":"Campinas"}'::jsonb, 'visita', now() - interval '518400000 milliseconds', '', '', true, '2026-12-27', now() - interval '518400000 milliseconds', null),
  ('s8', 'a22', 'focinho', 'Cecília Amaral', 'interessado8@email.example', '(19) 90000-2008', 'Moro sozinha e queria um gato adulto e calmo.', '{"especie":"gato","porte":"","moradia":"apartamento","horasSozinho":9,"criancas":false,"caes":false,"gatos":false,"energia":1,"experiencia":1,"cidade":"Campinas"}'::jsonb, 'visita', now() - interval '432000000 milliseconds', '', '', true, '2026-12-27', now() - interval '432000000 milliseconds', null),
  ('s9', 'a57', 'focinho', 'Família Duarte', 'interessado9@email.example', '(19) 90000-2009', 'A Nina seria nossa primeira cachorra juntos.', '{"especie":"cao","porte":"","moradia":"casa_quintal","horasSozinho":4,"criancas":true,"caes":false,"gatos":false,"energia":2,"experiencia":1,"cidade":"Campinas"}'::jsonb, 'adotada', now() - interval '1382400000 milliseconds', '', '', true, '2026-12-27', now() - interval '1382400000 milliseconds', null),
  ('s10', 'a56', 'focinho', 'Otávio Pires', 'interessado10@email.example', '(19) 90000-2010', 'Quero um cachorro grande para apartamento.', '{"especie":"cao","porte":"grande","moradia":"apartamento","horasSozinho":10,"criancas":true,"caes":true,"gatos":true,"energia":1,"experiencia":0,"cidade":"Campinas"}'::jsonb, 'encerrada', now() - interval '1036800000 milliseconds', 'Perfil não combina com o animal', '', true, '2026-12-27', now() - interval '1036800000 milliseconds', now() - interval '1036800000 milliseconds'),
  ('s11', 'a09', 'dora', 'Vânia Lopes', 'interessado11@email.example', '(19) 90000-2011', 'Prefiro gatos idosos. A minha faleceu no ano passado com 17 anos.', '{"especie":"gato","porte":"","moradia":"casa","horasSozinho":6,"criancas":false,"caes":false,"gatos":false,"energia":1,"experiencia":2,"cidade":"Valinhos"}'::jsonb, 'nova', now() - interval '69120000 milliseconds', '', '', true, '2026-12-27', now() - interval '69120000 milliseconds', null),
  ('s12', 'a15', 'dora', 'Pedro Antunes', 'interessado12@email.example', '(19) 90000-2012', 'Meu filho tem 8 anos e nosso gato é jovem também.', '{"especie":"gato","porte":"","moradia":"apartamento","horasSozinho":6,"criancas":true,"caes":false,"gatos":true,"energia":3,"experiencia":1,"cidade":"Vinhedo"}'::jsonb, 'analise', now() - interval '216000000 milliseconds', '', '', true, '2026-12-27', now() - interval '216000000 milliseconds', null),
  ('s13', 'a40', 'caio', 'Sandra Moreira', 'interessado13@email.example', '(19) 90000-2013', 'Temos duas crianças, de 3 e 6 anos.', '{"especie":"cao","porte":"grande","moradia":"casa_quintal","horasSozinho":5,"criancas":true,"caes":false,"gatos":false,"energia":2,"experiencia":1,"cidade":"Jundiaí"}'::jsonb, 'nova', now() - interval '86400000 milliseconds', '', '', true, '2026-12-27', now() - interval '86400000 milliseconds', null),
  ('s14', 'a55', 'caio', 'Diego Nunes', 'interessado14@email.example', '(19) 90000-2014', 'Tenho um gato e soube que a Mel já convive com gatos.', '{"especie":"cao","porte":"pequeno","moradia":"apartamento","horasSozinho":6,"criancas":false,"caes":false,"gatos":true,"energia":2,"experiencia":1,"cidade":"Jundiaí"}'::jsonb, 'visita', now() - interval '293760000 milliseconds', '', '', false, '2026-12-27', now() - interval '293760000 milliseconds', null),
  ('s15', 'a50', 'caio', 'Família Peixoto', 'interessado15@email.example', '(19) 90000-2015', 'O Farofa correu direto para os meninos.', '{"especie":"cao","porte":"","moradia":"casa_quintal","horasSozinho":4,"criancas":true,"caes":true,"gatos":false,"energia":3,"experiencia":1,"cidade":"Itupeva"}'::jsonb, 'adotada', now() - interval '1209600000 milliseconds', '', '', true, '2026-12-27', now() - interval '1209600000 milliseconds', null);

insert into public.movimentacoes (id, org_id, animal_id, tipo, texto, data, pessoa_id) values
  ('m1', 'focinho', 'a06', 'entrada', 'Sushi entrou no cadastro', now() - interval '3542400000 milliseconds', null),
  ('m2', 'focinho', 'a06', 'lar', 'Foi para o lar de {pessoa}', now() - interval '3412800000 milliseconds', 'l1'),
  ('m3', 'focinho', 'a06', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '3369600000 milliseconds', null),
  ('m4', 'focinho', 'a10', 'entrada', 'Pingo entrou no cadastro', now() - interval '1555200000 milliseconds', null),
  ('m5', 'focinho', 'a10', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '1382400000 milliseconds', null),
  ('m6', 'focinho', 'a13', 'entrada', 'Paçoca entrou no cadastro', now() - interval '1900800000 milliseconds', null),
  ('m7', 'focinho', 'a13', 'lar', 'Foi para o lar de {pessoa}', now() - interval '1771200000 milliseconds', 'l1'),
  ('m8', 'focinho', 'a13', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '1728000000 milliseconds', null),
  ('m9', 'focinho', 'a21', 'entrada', 'Tonha entrou no cadastro', now() - interval '16934400000 milliseconds', null),
  ('m10', 'focinho', 'a21', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '16761600000 milliseconds', null),
  ('m11', 'focinho', 'a33', 'entrada', 'Biscoito entrou no cadastro', now() - interval '1036800000 milliseconds', null),
  ('m12', 'focinho', 'a33', 'lar', 'Foi para o lar de {pessoa}', now() - interval '907200000 milliseconds', 'l2'),
  ('m13', 'focinho', 'a33', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '864000000 milliseconds', null),
  ('m14', 'focinho', 'a35', 'entrada', 'Canela entrou no cadastro', now() - interval '6307200000 milliseconds', null),
  ('m15', 'focinho', 'a35', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '6134400000 milliseconds', null),
  ('m16', 'focinho', 'a41', 'entrada', 'Barão entrou no cadastro', now() - interval '13305600000 milliseconds', null),
  ('m17', 'focinho', 'a41', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '13132800000 milliseconds', null),
  ('m18', 'focinho', 'a43', 'entrada', 'Faísca entrou no cadastro', now() - interval '3024000000 milliseconds', null),
  ('m19', 'focinho', 'a43', 'lar', 'Foi para o lar de {pessoa}', now() - interval '2894400000 milliseconds', 'l2'),
  ('m20', 'focinho', 'a43', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '2851200000 milliseconds', null),
  ('m21', 'focinho', 'a45', 'entrada', 'Lobo entrou no cadastro', now() - interval '2419200000 milliseconds', null),
  ('m22', 'focinho', 'a45', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '2246400000 milliseconds', null),
  ('m23', 'focinho', 'a56', 'entrada', 'Urso entrou no cadastro', now() - interval '7603200000 milliseconds', null),
  ('m24', 'focinho', 'a56', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '7430400000 milliseconds', null),
  ('m25', 'focinho', 'a57', 'entrada', 'Nina entrou no cadastro', now() - interval '4147200000 milliseconds', null),
  ('m26', 'focinho', 'a57', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '3974400000 milliseconds', null),
  ('m27', 'focinho', 'a65', 'entrada', 'Caramelo entrou no cadastro', now() - interval '5270400000 milliseconds', null),
  ('m28', 'focinho', 'a65', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '5097600000 milliseconds', null),
  ('m29', 'focinho', 'a05', 'entrada', 'Neve entrou no cadastro', now() - interval '4492800000 milliseconds', null),
  ('m30', 'focinho', 'a05', 'lar', 'Foi para o lar de {pessoa}', now() - interval '4363200000 milliseconds', 'l3'),
  ('m31', 'focinho', 'a05', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '4320000000 milliseconds', null),
  ('m32', 'focinho', 'a17', 'entrada', 'Fred entrou no cadastro', now() - interval '10108800000 milliseconds', null),
  ('m33', 'focinho', 'a17', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '9936000000 milliseconds', null),
  ('m34', 'focinho', 'a22', 'entrada', 'Mingau entrou no cadastro', now() - interval '12009600000 milliseconds', null),
  ('m35', 'focinho', 'a22', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '11836800000 milliseconds', null),
  ('m36', 'focinho', 'a25', 'entrada', 'Pipoca entrou no cadastro', now() - interval '1296000000 milliseconds', null),
  ('m37', 'focinho', 'a25', 'lar', 'Foi para o lar de {pessoa}', now() - interval '1166400000 milliseconds', 'l1'),
  ('m38', 'focinho', 'a25', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '1123200000 milliseconds', null),
  ('m39', 'focinho', 'a48', 'entrada', 'Zeca entrou no cadastro', now() - interval '259200000 milliseconds', null),
  ('m40', 'focinho', 'a49', 'entrada', 'Oliva entrou no cadastro', now() - interval '2592000000 milliseconds', null),
  ('m41', 'focinho', 'a49', 'lar', 'Foi para o lar de {pessoa}', now() - interval '2462400000 milliseconds', 'l3'),
  ('m42', 'focinho', 'a49', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '2419200000 milliseconds', null),
  ('m43', 'focinho', 'a60', 'entrada', 'Tigre entrou no cadastro', now() - interval '5702400000 milliseconds', null),
  ('m44', 'focinho', 'a60', 'compartilhamento', 'Compartilhamento definido como Rede', now() - interval '5529600000 milliseconds', null),
  ('m45', 'focinho', 'a66', 'entrada', 'Sombra entrou no cadastro', now() - interval '8121600000 milliseconds', null),
  ('m46', 'focinho', 'a66', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '7948800000 milliseconds', null),
  ('m47', 'dora', 'a29', 'entrada', 'Algodão entrou no cadastro', now() - interval '3801600000 milliseconds', null),
  ('m48', 'dora', 'a29', 'lar', 'Foi para o lar de {pessoa}', now() - interval '3672000000 milliseconds', 'l5'),
  ('m49', 'dora', 'a29', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '3628800000 milliseconds', null),
  ('m50', 'dora', 'a36', 'entrada', 'Fubá entrou no cadastro', now() - interval '777600000 milliseconds', null),
  ('m51', 'dora', 'a36', 'lar', 'Foi para o lar de {pessoa}', now() - interval '648000000 milliseconds', 'l5'),
  ('m52', 'dora', 'a36', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '604800000 milliseconds', null),
  ('m53', 'dora', 'a42', 'entrada', 'Pérola entrou no cadastro', now() - interval '1728000000 milliseconds', null),
  ('m54', 'dora', 'a42', 'lar', 'Foi para o lar de {pessoa}', now() - interval '1598400000 milliseconds', 'l5'),
  ('m55', 'dora', 'a42', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '1555200000 milliseconds', null),
  ('m56', 'dora', 'a07', 'entrada', 'Gaia entrou no cadastro', now() - interval '6998400000 milliseconds', null),
  ('m57', 'dora', 'a07', 'lar', 'Foi para o lar de {pessoa}', now() - interval '6868800000 milliseconds', 'l5'),
  ('m58', 'dora', 'a07', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '6825600000 milliseconds', null),
  ('m59', 'dora', 'a09', 'entrada', 'Dona Flor entrou no cadastro', now() - interval '18144000000 milliseconds', null),
  ('m60', 'dora', 'a09', 'lar', 'Foi para o lar de {pessoa}', now() - interval '18014400000 milliseconds', 'l6'),
  ('m61', 'dora', 'a09', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '17971200000 milliseconds', null),
  ('m62', 'dora', 'a15', 'entrada', 'Cenoura entrou no cadastro', now() - interval '2851200000 milliseconds', null),
  ('m63', 'dora', 'a15', 'lar', 'Foi para o lar de {pessoa}', now() - interval '2721600000 milliseconds', 'l6'),
  ('m64', 'dora', 'a15', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '2678400000 milliseconds', null),
  ('m65', 'dora', 'a28', 'entrada', 'Cisco entrou no cadastro', now() - interval '518400000 milliseconds', null),
  ('m66', 'dora', 'a28', 'lar', 'Foi para o lar de {pessoa}', now() - interval '388800000 milliseconds', 'l5'),
  ('m67', 'dora', 'a28', 'compartilhamento', 'Compartilhamento definido como Rede', now() - interval '345600000 milliseconds', null),
  ('m68', 'dora', 'a44', 'entrada', 'Lua entrou no cadastro', now() - interval '2246400000 milliseconds', null),
  ('m69', 'dora', 'a44', 'lar', 'Foi para o lar de {pessoa}', now() - interval '2116800000 milliseconds', 'l6'),
  ('m70', 'dora', 'a44', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '2073600000 milliseconds', null),
  ('m71', 'dora', 'a64', 'entrada', 'Marfim entrou no cadastro', now() - interval '8812800000 milliseconds', null),
  ('m72', 'dora', 'a64', 'lar', 'Foi para o lar de {pessoa}', now() - interval '8683200000 milliseconds', 'l5'),
  ('m73', 'dora', 'a64', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '8640000000 milliseconds', null),
  ('m74', 'caio', 'a26', 'entrada', 'Maré entrou no cadastro', now() - interval '4752000000 milliseconds', null),
  ('m75', 'caio', 'a26', 'lar', 'Foi para o lar de {pessoa}', now() - interval '4622400000 milliseconds', 'l7'),
  ('m76', 'caio', 'a26', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '4579200000 milliseconds', null),
  ('m77', 'caio', 'a31', 'entrada', 'Orelha entrou no cadastro', now() - interval '950400000 milliseconds', null),
  ('m78', 'caio', 'a31', 'lar', 'Foi para o lar de {pessoa}', now() - interval '820800000 milliseconds', 'l8'),
  ('m79', 'caio', 'a31', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '777600000 milliseconds', null),
  ('m80', 'caio', 'a39', 'entrada', 'Tulipa entrou no cadastro', now() - interval '3196800000 milliseconds', null),
  ('m81', 'caio', 'a39', 'lar', 'Foi para o lar de {pessoa}', now() - interval '3067200000 milliseconds', 'l7'),
  ('m82', 'caio', 'a39', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '3024000000 milliseconds', null),
  ('m83', 'caio', 'a40', 'entrada', 'Sol entrou no cadastro', now() - interval '5875200000 milliseconds', null),
  ('m84', 'caio', 'a40', 'lar', 'Foi para o lar de {pessoa}', now() - interval '5745600000 milliseconds', 'l7'),
  ('m85', 'caio', 'a40', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '5702400000 milliseconds', null),
  ('m86', 'caio', 'a50', 'entrada', 'Farofa entrou no cadastro', now() - interval '4924800000 milliseconds', null),
  ('m87', 'caio', 'a50', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '4752000000 milliseconds', null),
  ('m88', 'caio', 'a53', 'entrada', 'Chico entrou no cadastro', now() - interval '6825600000 milliseconds', null),
  ('m89', 'caio', 'a53', 'lar', 'Foi para o lar de {pessoa}', now() - interval '6696000000 milliseconds', 'l7'),
  ('m90', 'caio', 'a53', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '6652800000 milliseconds', null),
  ('m91', 'caio', 'a54', 'entrada', 'Amora entrou no cadastro', now() - interval '1209600000 milliseconds', null),
  ('m92', 'caio', 'a54', 'lar', 'Foi para o lar de {pessoa}', now() - interval '1080000000 milliseconds', 'l8'),
  ('m93', 'caio', 'a54', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '1036800000 milliseconds', null),
  ('m94', 'caio', 'a55', 'entrada', 'Mel entrou no cadastro', now() - interval '2073600000 milliseconds', null),
  ('m95', 'caio', 'a55', 'lar', 'Foi para o lar de {pessoa}', now() - interval '1944000000 milliseconds', 'l9'),
  ('m96', 'caio', 'a55', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '1900800000 milliseconds', null),
  ('m97', 'caio', 'a63', 'entrada', 'Bento entrou no cadastro', now() - interval '691200000 milliseconds', null),
  ('m98', 'caio', 'a63', 'lar', 'Foi para o lar de {pessoa}', now() - interval '561600000 milliseconds', 'l8'),
  ('m99', 'caio', 'a63', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '518400000 milliseconds', null),
  ('m100', 'caio', 'a16', 'entrada', 'Lili entrou no cadastro', now() - interval '4233600000 milliseconds', null),
  ('m101', 'caio', 'a16', 'lar', 'Foi para o lar de {pessoa}', now() - interval '4104000000 milliseconds', 'l9'),
  ('m102', 'caio', 'a16', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '4060800000 milliseconds', null),
  ('m103', 'caio', 'a38', 'entrada', 'Chumbo entrou no cadastro', now() - interval '11059200000 milliseconds', null),
  ('m104', 'caio', 'a38', 'lar', 'Foi para o lar de {pessoa}', now() - interval '10929600000 milliseconds', 'l9'),
  ('m105', 'caio', 'a38', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '10886400000 milliseconds', null),
  ('m106', 'caio', 'a46', 'entrada', 'Ravi entrou no cadastro', now() - interval '1814400000 milliseconds', null),
  ('m107', 'caio', 'a46', 'lar', 'Foi para o lar de {pessoa}', now() - interval '1684800000 milliseconds', 'l9'),
  ('m108', 'caio', 'a46', 'compartilhamento', 'Compartilhamento definido como Rede', now() - interval '1641600000 milliseconds', null),
  ('m109', 'caio', 'a47', 'entrada', 'Leôncio entrou no cadastro', now() - interval '7948800000 milliseconds', null),
  ('m110', 'caio', 'a47', 'lar', 'Foi para o lar de {pessoa}', now() - interval '7819200000 milliseconds', 'l9'),
  ('m111', 'caio', 'a47', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '7776000000 milliseconds', null),
  ('m112', 'caio', 'a58', 'entrada', 'Trigo entrou no cadastro', now() - interval '1468800000 milliseconds', null),
  ('m113', 'caio', 'a58', 'lar', 'Foi para o lar de {pessoa}', now() - interval '1339200000 milliseconds', 'l8'),
  ('m114', 'caio', 'a58', 'compartilhamento', 'Compartilhamento definido como Vitrine pública', now() - interval '1296000000 milliseconds', null),
  ('m115', 'focinho', 'a45', 'status', 'Status mudou de Disponível para Em tratamento', now() - interval '432000000 milliseconds', null),
  ('m116', 'focinho', 'a13', 'status', 'Status mudou de Disponível para Reservado', now() - interval '95040000 milliseconds', null),
  ('m117', 'focinho', 'a57', 'adocao', 'Adoção registrada para {pessoa}', now() - interval '777600000 milliseconds', 's9'),
  ('m118', 'caio', 'a50', 'adocao', 'Adoção registrada para {pessoa}', now() - interval '691200000 milliseconds', 's15');

insert into public.notificacoes (id, org_id, tipo, texto, detalhe, link, data, lida, pessoa_id) values
  ('n1', 'focinho', 'interesse', '{pessoa} quer adotar Tonha', '', '/painel/interessados/s1', now() - interval '17280000 milliseconds', false, 's1'),
  ('n2', 'focinho', 'interesse', '{pessoa} quer adotar Faísca', '', '/painel/interessados/s2', now() - interval '51840000 milliseconds', false, 's2'),
  ('n3', 'focinho', 'rede', 'Dora Meireles ofereceu lar temporário para Tigre', 'Tenho uma vaga a partir de segunda e experiência com gatos ariscos.', '/painel/animais/a60', now() - interval '120960000 milliseconds', false, null),
  ('n4', 'focinho', 'interesse', '{pessoa} quer adotar Fred', '', '/painel/interessados/s3', now() - interval '112320000 milliseconds', true, 's3'),
  ('n5', 'dora', 'interesse', '{pessoa} quer adotar Dona Flor', '', '/painel/interessados/s11', now() - interval '69120000 milliseconds', false, 's11'),
  ('n6', 'caio', 'interesse', '{pessoa} quer adotar Sol', '', '/painel/interessados/s13', now() - interval '86400000 milliseconds', false, 's13');

insert into public.adocoes (id, org_id, animal_id, solicitacao_id, adotante, cidade, data, observacoes, devolvida_em) values
  ('ad1', 'focinho', 'a57', 's9', 'Família Duarte', 'Campinas', now() - interval '777600000 milliseconds', 'Termo assinado na sede. Retorno em 30 dias.', null),
  ('ad2', 'caio', 'a50', 's15', 'Família Peixoto', 'Itupeva', now() - interval '691200000 milliseconds', '', null);

end $$;

revoke all on function public.recriar_dados_de_demonstracao() from public, anon, authenticated;
grant execute on function public.recriar_dados_de_demonstracao() to service_role;

select public.recriar_dados_de_demonstracao();
