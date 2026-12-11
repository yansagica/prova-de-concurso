-- ============================================================================
-- Fase 0 — Migration 001: Schema Inicial do Portal Prova de Concurso
-- ============================================================================

create extension if not exists pgcrypto;

-- Função utilitária para atualizar updated_at automaticamente
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. Bancas Organizadoras
-- ----------------------------------------------------------------------------
create table if not exists public.bancas (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  sigla text not null unique,
  slug text not null unique,
  estilo text not null default 'multipla_escolha'
    check (estilo in ('multipla_escolha', 'certo_errado', 'misto')),
  descricao text,
  ativa boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_bancas_updated_at
  before update on public.bancas
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 2. Concursos e Provas (cadernos oficiais)
-- ----------------------------------------------------------------------------
create table if not exists public.concursos (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  orgao text not null,
  cargo text,
  ano int not null check (ano >= 1990 and ano <= 2100),
  esfera text check (esfera in ('federal', 'estadual', 'municipal')),
  uf char(2),
  banca_id uuid references public.bancas(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_concursos_updated_at
  before update on public.concursos
  for each row execute function public.set_updated_at();

create table if not exists public.provas (
  id uuid primary key default gen_random_uuid(),
  concurso_id uuid references public.concursos(id) on delete cascade,
  banca_id uuid not null references public.bancas(id) on delete restrict,
  titulo text not null,
  caderno text not null default 'Unico',
  ano int not null check (ano >= 1990 and ano <= 2100),
  nivel text check (nivel in ('fundamental', 'medio', 'superior')),
  pdf_prova_path text,
  pdf_gabarito_path text,
  status_importacao text not null default 'pendente'
    check (status_importacao in ('pendente', 'processando', 'em_revisao', 'publicada', 'erro')),
  total_questoes_extraidas int not null default 0,
  observacoes_importacao text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_provas_updated_at
  before update on public.provas
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. Taxonomia Controlada (Disciplinas e Assuntos)
-- ----------------------------------------------------------------------------
create table if not exists public.disciplinas (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique,
  slug text not null unique,
  icone text,
  ordem int not null default 0,
  ativa boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.assuntos (
  id uuid primary key default gen_random_uuid(),
  disciplina_id uuid not null references public.disciplinas(id) on delete cascade,
  nome text not null,
  slug text not null,
  ordem int not null default 0,
  ativa boolean not null default true,
  created_at timestamptz not null default now(),
  unique (disciplina_id, slug)
);

-- ----------------------------------------------------------------------------
-- 4. Textos de Apoio (compartilhados entre questões de uma mesma prova)
-- ----------------------------------------------------------------------------
create table if not exists public.textos_apoio (
  id uuid primary key default gen_random_uuid(),
  prova_id uuid references public.provas(id) on delete cascade,
  titulo text,
  conteudo text not null,
  fonte text,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 5. Questões
-- ----------------------------------------------------------------------------
create table if not exists public.questoes (
  id uuid primary key default gen_random_uuid(),
  prova_id uuid references public.provas(id) on delete set null,
  banca_id uuid not null references public.bancas(id) on delete restrict,
  disciplina_id uuid not null references public.disciplinas(id) on delete restrict,
  assunto_id uuid references public.assuntos(id) on delete set null,
  texto_apoio_id uuid references public.textos_apoio(id) on delete set null,
  numero_na_prova int,
  ano int not null check (ano >= 1990 and ano <= 2100),
  tipo text not null default 'multipla_escolha'
    check (tipo in ('multipla_escolha', 'certo_errado')),
  enunciado text not null,
  alternativas jsonb not null,
  gabarito text not null,
  anulada boolean not null default false,
  possui_imagem boolean not null default false,
  comentario_professor text,
  erros_alternativas jsonb,
  dificuldade text check (dificuldade in ('facil', 'media', 'dificil')),
  status text not null default 'em_revisao'
    check (status in ('rascunho', 'em_revisao', 'ativa', 'anulada', 'desativada')),
  hash_enunciado text not null unique,
  revisado_por uuid references auth.users(id) on delete set null,
  revisado_em timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_questoes_updated_at
  before update on public.questoes
  for each row execute function public.set_updated_at();

create index if not exists idx_questoes_filtro_principal
  on public.questoes (status, banca_id, disciplina_id, ano);

create index if not exists idx_questoes_disciplina_assunto
  on public.questoes (disciplina_id, assunto_id)
  where status = 'ativa';

create index if not exists idx_questoes_prova
  on public.questoes (prova_id, numero_na_prova);

-- ----------------------------------------------------------------------------
-- 6. Mídias de Questões (para Fase 3: gráficos, tabelas e imagens recortadas)
-- ----------------------------------------------------------------------------
create table if not exists public.questao_midias (
  id uuid primary key default gen_random_uuid(),
  questao_id uuid not null references public.questoes(id) on delete cascade,
  tipo text not null check (tipo in ('imagem', 'tabela', 'grafico')),
  storage_path text not null,
  legenda text,
  ordem int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_questao_midias_questao
  on public.questao_midias (questao_id, ordem);

-- ----------------------------------------------------------------------------
-- 7. Simulados Curados e Públicos
-- ----------------------------------------------------------------------------
create table if not exists public.simulados (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  titulo text not null,
  descricao text,
  banca_id uuid references public.bancas(id) on delete set null,
  disciplina_id uuid references public.disciplinas(id) on delete set null,
  prova_id uuid references public.provas(id) on delete set null,
  questoes_ids uuid[] not null default '{}',
  tempo_sugerido_min int not null default 30,
  is_pro_only boolean not null default false,
  destaque boolean not null default false,
  ativo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_simulados_updated_at
  before update on public.simulados
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 8. Perfis de Usuários e Planos
-- ----------------------------------------------------------------------------
create table if not exists public.perfis (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text,
  email text,
  plano text not null default 'free'
    check (plano in ('free', 'pro_mensal', 'pro_anual', 'reta_final')),
  plano_expira_em timestamptz,
  is_admin boolean not null default false,
  questoes_hoje_count int not null default 0,
  questoes_hoje_data date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_perfis_updated_at
  before update on public.perfis
  for each row execute function public.set_updated_at();

-- Cria perfil automaticamente quando um usuário se cadastra no Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.perfis (id, nome, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 9. Respostas dos Usuários (Histórico, Estatísticas e Caderno de Erros)
-- ----------------------------------------------------------------------------
create table if not exists public.respostas_usuarios (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  questao_id uuid not null references public.questoes(id) on delete cascade,
  simulado_id uuid references public.simulados(id) on delete set null,
  alternativa_marcada text not null,
  acertou boolean not null,
  tempo_segundos int,
  respondido_em timestamptz not null default now()
);

create index if not exists idx_respostas_user_data
  on public.respostas_usuarios (user_id, respondido_em desc);

create index if not exists idx_respostas_caderno_erros
  on public.respostas_usuarios (user_id, questao_id)
  where acertou = false;

-- ----------------------------------------------------------------------------
-- 10. Reportes de Erro em Questões (Qualidade Colaborativa)
-- ----------------------------------------------------------------------------
create table if not exists public.reportes_questoes (
  id uuid primary key default gen_random_uuid(),
  questao_id uuid not null references public.questoes(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  motivo text not null
    check (motivo in (
      'gabarito_errado',
      'enunciado_cortado',
      'imagem_ausente',
      'questao_anulada',
      'classificacao_errada',
      'outro'
    )),
  detalhes text,
  status text not null default 'aberto'
    check (status in ('aberto', 'em_analise', 'resolvido', 'descartado')),
  created_at timestamptz not null default now()
);
