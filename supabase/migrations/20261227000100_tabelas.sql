-- Tabelas da rede. Os limites repetem os esquemas Zod de src/application/esquemas como última defesa:
-- o adaptador valida antes, e quem chama a API direto esbarra aqui.
-- Ids são texto para o seed usar os mesmos ids do modo demonstração (focinho, a21...).

create table public.organizacoes (
  id text primary key default gen_random_uuid()::text,
  nome text not null check (char_length(btrim(nome)) between 1 and 120),
  tipo text not null check (tipo in ('ong', 'protetor')),
  cidade text not null check (char_length(btrim(cidade)) between 1 and 120),
  uf text not null check (uf ~ '^[A-Z]{2}$'),
  cor text not null check (cor ~ '^#[0-9a-f]{6}$'),
  sobre text not null default '' check (char_length(sobre) <= 300),
  criada_em timestamptz not null default now()
);

-- Separada de organizacoes porque o RLS é por linha: só a própria organização lê estes campos.
create table public.organizacoes_contato (
  org_id text primary key references public.organizacoes (id) on delete cascade,
  responsavel text not null check (char_length(btrim(responsavel)) between 1 and 120),
  email text not null check (char_length(email) <= 160 and email like '%_@_%'),
  telefone text not null check (char_length(btrim(telefone)) between 1 and 120),
  nivel_padrao text not null check (nivel_padrao in ('privado', 'rede', 'vitrine')),
  canais jsonb not null default '{"painel": true, "email": true, "whatsapp": false}'
    check (canais ? 'email' and canais ? 'whatsapp' and canais -> 'painel' = 'true'::jsonb)
);

-- Uma conta por organização nesta fase; o unique (org_id) sai quando houver vários membros.
create table public.membros (
  usuario_id uuid primary key references auth.users (id) on delete cascade,
  org_id text not null unique references public.organizacoes (id) on delete cascade
);

create table public.lares (
  id text primary key default gen_random_uuid()::text,
  org_id text not null references public.organizacoes (id) on delete cascade,
  nome text not null check (char_length(btrim(nome)) between 1 and 80),
  bairro text not null check (char_length(btrim(bairro)) between 1 and 80),
  cidade text not null check (char_length(btrim(cidade)) between 1 and 80),
  telefone text not null check (char_length(btrim(telefone)) between 1 and 80),
  capacidade integer not null check (capacidade between 1 and 50),
  aceita text[] not null check (cardinality(aceita) >= 1 and aceita <@ array['cao', 'gato']),
  disponivel_ate timestamptz,
  ativo boolean not null default true,
  obs text not null default '' check (char_length(obs) <= 300)
);
create index lares_org_id on public.lares (org_id);

create table public.animais (
  id text primary key default gen_random_uuid()::text,
  org_id text not null references public.organizacoes (id) on delete cascade,
  nome text not null check (char_length(btrim(nome)) between 1 and 40),
  especie text not null check (especie in ('cao', 'gato')),
  sexo text not null check (sexo in ('F', 'M')),
  porte text not null check (porte in ('pequeno', 'medio', 'grande')),
  idade_meses integer not null check (idade_meses between 0 and 360),
  raca text not null check (char_length(raca) <= 60),
  -- Data URLs até a change que leva as fotos para o Storage.
  fotos text[] not null default '{}' check (cardinality(fotos) <= 5),
  energia smallint not null check (energia in (1, 2, 3)),
  criancas boolean,
  caes boolean,
  gatos boolean,
  horas_sozinho smallint not null check (horas_sozinho in (2, 4, 6, 8, 10)),
  precisa_quintal boolean not null,
  experiencia smallint not null check (experiencia in (0, 1, 2)),
  cadastrado_em timestamptz not null default now(),
  status text not null check (status in ('disponivel', 'reservado', 'tratamento', 'indisponivel', 'adotado')),
  nivel text not null check (nivel in ('privado', 'rede', 'vitrine')),
  lar_id text references public.lares (id) on delete set null,
  historia text not null default '' check (char_length(historia) <= 800),
  castrado boolean not null,
  vacinado boolean not null,
  vermifugado boolean not null
);
create index animais_org_id on public.animais (org_id);
create index animais_vitrine on public.animais (cadastrado_em) where status = 'disponivel' and nivel = 'vitrine';

create table public.solicitacoes (
  id text primary key default gen_random_uuid()::text,
  animal_id text not null references public.animais (id) on delete cascade,
  org_id text not null references public.organizacoes (id) on delete cascade,
  nome text not null check (char_length(btrim(nome)) between 3 and 120),
  email text not null check (char_length(email) <= 160 and email like '%_@_%'),
  telefone text not null check (char_length(telefone) <= 20),
  mensagem text not null default '' check (char_length(mensagem) <= 600),
  perfil jsonb not null check (jsonb_typeof(perfil) = 'object'),
  etapa text not null check (etapa in ('nova', 'analise', 'visita', 'adotada', 'encerrada')),
  criada_em timestamptz not null default now(),
  motivo text not null default '' check (char_length(motivo) <= 120),
  anotacoes text not null default '' check (char_length(anotacoes) <= 1000),
  outros_animais boolean not null default false,
  privacidade_versao text,
  privacidade_em timestamptz,
  encerrada_em timestamptz,
  check ((privacidade_versao is null) = (privacidade_em is null))
);
create index solicitacoes_org_id on public.solicitacoes (org_id);
create index solicitacoes_animal_id on public.solicitacoes (animal_id);

-- pessoa_id aponta para uma solicitação ou um lar; sem chave estrangeira porque a pessoa pode ser apagada
-- e o texto passa a mostrar "pessoa removida".
create table public.movimentacoes (
  id text primary key default gen_random_uuid()::text,
  org_id text not null references public.organizacoes (id) on delete cascade,
  animal_id text not null references public.animais (id) on delete cascade,
  tipo text not null check (tipo in ('entrada', 'status', 'lar', 'compartilhamento', 'adocao', 'devolucao', 'edicao')),
  texto text not null,
  data timestamptz not null default now(),
  pessoa_id text
);
create index movimentacoes_org_id on public.movimentacoes (org_id);

create table public.notificacoes (
  id text primary key default gen_random_uuid()::text,
  org_id text not null references public.organizacoes (id) on delete cascade,
  tipo text not null check (tipo in ('interesse', 'rede')),
  texto text not null,
  detalhe text not null default '',
  link text not null,
  data timestamptz not null default now(),
  lida boolean not null default false,
  pessoa_id text
);
create index notificacoes_org_id on public.notificacoes (org_id);

create table public.adocoes (
  id text primary key default gen_random_uuid()::text,
  org_id text not null references public.organizacoes (id) on delete cascade,
  animal_id text not null references public.animais (id) on delete cascade,
  solicitacao_id text not null,
  adotante text not null,
  cidade text not null default '',
  data timestamptz not null,
  observacoes text not null default '' check (char_length(observacoes) <= 400),
  devolvida_em timestamptz
);
create index adocoes_org_id on public.adocoes (org_id);

-- Só o seed preenche: o histórico fictício dos meses anteriores ao atual. Vazia em produção.
create table public.historico_adocoes (
  org_id text primary key references public.organizacoes (id) on delete cascade,
  adocoes integer[] not null,
  dias_medios integer not null check (dias_medios >= 0)
);
