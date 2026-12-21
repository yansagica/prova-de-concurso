-- ============================================================================
-- Migration 008: Taxonomia cadastral + classificação assistida do migrador
-- - assuntos podem ter um assunto pai (subassunto)
-- - questões guardam confiança/status/justificativa da classificação da IA
-- ============================================================================

alter table public.assuntos
  add column if not exists parent_id uuid references public.assuntos(id) on delete set null;

create index if not exists idx_assuntos_parent
  on public.assuntos (parent_id)
  where parent_id is not null;

alter table public.questoes
  add column if not exists classificacao_confianca numeric(4,3)
    check (classificacao_confianca is null or (classificacao_confianca >= 0 and classificacao_confianca <= 1)),
  add column if not exists classificacao_status text not null default 'sugerida'
    check (classificacao_status in ('sugerida', 'pendente', 'confirmada')),
  add column if not exists classificacao_justificativa text;

create index if not exists idx_questoes_classificacao_pendente
  on public.questoes (prova_id, classificacao_status)
  where classificacao_status = 'pendente';
