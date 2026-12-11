-- ============================================================================
-- Fase 0 — Migration 003: Políticas RLS, Proteção PRO e Buckets de Storage
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Funções Auxiliares de Autorização
-- ----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.perfis
    where id = auth.uid()
      and is_admin = true
  );
$$;

create or replace function public.is_pro_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.perfis
    where id = auth.uid()
      and plano in ('pro_mensal', 'pro_anual', 'reta_final')
      and (plano_expira_em is null or plano_expira_em > now())
  );
$$;

-- Impede que o usuário comum altere seu próprio plano ou flag is_admin pelo client
create or replace function public.prevent_perfil_privilege_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if current_user in ('postgres', 'service_role') or public.is_admin() then
    return new;
  end if;

  if new.plano is distinct from old.plano
     or new.plano_expira_em is distinct from old.plano_expira_em
     or new.is_admin is distinct from old.is_admin then
    raise exception 'Alteração de plano ou permissão administrativa só pode ser feita pelo servidor.';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_perfis_no_escalation on public.perfis;
create trigger trg_perfis_no_escalation
  before update on public.perfis
  for each row execute function public.prevent_perfil_privilege_escalation();

-- ----------------------------------------------------------------------------
-- 2. Habilitar RLS em todas as tabelas
-- ----------------------------------------------------------------------------
alter table public.bancas enable row level security;
alter table public.concursos enable row level security;
alter table public.provas enable row level security;
alter table public.disciplinas enable row level security;
alter table public.assuntos enable row level security;
alter table public.textos_apoio enable row level security;
alter table public.questoes enable row level security;
alter table public.questao_midias enable row level security;
alter table public.simulados enable row level security;
alter table public.perfis enable row level security;
alter table public.respostas_usuarios enable row level security;
alter table public.reportes_questoes enable row level security;

-- ----------------------------------------------------------------------------
-- 3. Políticas de Leitura Pública / Catálogo
-- ----------------------------------------------------------------------------
create policy "Bancas ativas visíveis para todos"
  on public.bancas for select
  using (ativa = true or public.is_admin());

create policy "Apenas admins gerenciam bancas"
  on public.bancas for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Disciplinas ativas visíveis para todos"
  on public.disciplinas for select
  using (ativa = true or public.is_admin());

create policy "Apenas admins gerenciam disciplinas"
  on public.disciplinas for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Assuntos ativos visíveis para todos"
  on public.assuntos for select
  using (ativa = true or public.is_admin());

create policy "Apenas admins gerenciam assuntos"
  on public.assuntos for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Concursos visíveis para todos"
  on public.concursos for select
  using (true);

create policy "Apenas admins gerenciam concursos"
  on public.concursos for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Provas publicadas visíveis para todos"
  on public.provas for select
  using (status_importacao = 'publicada' or public.is_admin());

create policy "Apenas admins gerenciam provas"
  on public.provas for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Textos de apoio visíveis para todos"
  on public.textos_apoio for select
  using (true);

create policy "Apenas admins gerenciam textos de apoio"
  on public.textos_apoio for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Mídias de questões visíveis para todos"
  on public.questao_midias for select
  using (true);

create policy "Apenas admins gerenciam mídias"
  on public.questao_midias for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 4. Questões e View Pública com Proteção de Conteúdo PRO
-- ----------------------------------------------------------------------------
-- A tabela questoes fica restrita a admins (e service_role no backend)
-- para nunca expor comentario_professor/erros_alternativas via query direta.
create policy "Apenas admins acessam tabela base de questões"
  on public.questoes for all
  using (public.is_admin())
  with check (public.is_admin());

-- View segura para o app: filtra status = 'ativa' e mascara campos PRO para usuários Free/anônimos
create or replace view public.questoes_publicas as
select
  q.id,
  q.prova_id,
  q.banca_id,
  q.disciplina_id,
  q.assunto_id,
  q.texto_apoio_id,
  q.numero_na_prova,
  q.ano,
  q.tipo,
  q.enunciado,
  q.alternativas,
  q.gabarito,
  q.anulada,
  q.possui_imagem,
  case
    when public.is_pro_user() or public.is_admin() then q.comentario_professor
    else null
  end as comentario_professor,
  case
    when public.is_pro_user() or public.is_admin() then q.erros_alternativas
    else null
  end as erros_alternativas,
  q.dificuldade,
  q.created_at
from public.questoes q
where q.status = 'ativa';

grant select on public.questoes_publicas to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 5. Simulados (Free e PRO)
-- ----------------------------------------------------------------------------
create policy "Simulados ativos visíveis conforme plano"
  on public.simulados for select
  using (
    public.is_admin()
    or (ativo = true and (is_pro_only = false or public.is_pro_user()))
  );

create policy "Apenas admins gerenciam simulados"
  on public.simulados for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 6. Perfis, Respostas e Reportes (Escopo por Usuário)
-- ----------------------------------------------------------------------------
create policy "Usuário vê seu próprio perfil"
  on public.perfis for select
  using (auth.uid() = id or public.is_admin());

create policy "Usuário atualiza seu próprio perfil"
  on public.perfis for update
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

create policy "Usuário vê suas próprias respostas"
  on public.respostas_usuarios for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Usuário registra suas próprias respostas"
  on public.respostas_usuarios for insert
  with check (auth.uid() = user_id);

create policy "Qualquer usuário autenticado pode reportar erro em questão"
  on public.reportes_questoes for insert
  with check (auth.uid() = user_id or user_id is null);

create policy "Usuário vê seus reportes e admin vê todos"
  on public.reportes_questoes for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Apenas admins atualizam status de reportes"
  on public.reportes_questoes for update
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 7. Buckets do Supabase Storage
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values
  ('provas-pdfs', 'provas-pdfs', false),
  ('questoes-midias', 'questoes-midias', true)
on conflict (id) do nothing;

-- Storage policies para provas-pdfs (privado, apenas admin)
create policy "Admins leem PDFs de provas"
  on storage.objects for select
  using (bucket_id = 'provas-pdfs' and public.is_admin());

create policy "Admins enviam PDFs de provas"
  on storage.objects for insert
  with check (bucket_id = 'provas-pdfs' and public.is_admin());

create policy "Admins removem PDFs de provas"
  on storage.objects for delete
  using (bucket_id = 'provas-pdfs' and public.is_admin());

-- Storage policies para questoes-midias (leitura pública, escrita admin)
create policy "Leitura pública de mídias de questões"
  on storage.objects for select
  using (bucket_id = 'questoes-midias');

create policy "Admins enviam mídias de questões"
  on storage.objects for insert
  with check (bucket_id = 'questoes-midias' and public.is_admin());

create policy "Admins removem mídias de questões"
  on storage.objects for delete
  using (bucket_id = 'questoes-midias' and public.is_admin());
