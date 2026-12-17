-- ============================================================================
-- Migration 006: Categoria de Questões Inéditas (IA) e Cota Diária PRO
-- ============================================================================

-- 1. Diferenciar questões oficiais de provas vs inéditas geradas por IA
alter table public.questoes
  add column if not exists origem text not null default 'oficial'
    check (origem in ('oficial', 'ia_inedita'));

create index if not exists idx_questoes_origem_filtro
  on public.questoes (origem, banca_id, disciplina_id)
  where status = 'ativa';

-- 2. Atualizar a view pública para expor o campo origem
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
  q.created_at,
  q.origem
from public.questoes q
where q.status = 'ativa';

grant select on public.questoes_publicas to anon, authenticated;

-- 3. Controle de cota diária de gerações inéditas por usuário PRO
alter table public.perfis
  add column if not exists ia_geracoes_hoje_count int not null default 0,
  add column if not exists ia_geracoes_hoje_data date not null default current_date;
