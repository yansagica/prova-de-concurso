-- ============================================================================
-- Fase 1 — Migration 005: Adicionar Língua Inglesa e Estatística na Taxonomia
-- ============================================================================

insert into public.disciplinas (nome, slug, icone, ordem)
values
  ('Língua Inglesa', 'ingles', 'Languages', 14),
  ('Estatística e Probabilidade', 'estatistica', 'TrendingUp', 15)
on conflict (slug) do nothing;

with disc as (
  select id, slug from public.disciplinas
)
insert into public.assuntos (disciplina_id, nome, slug, ordem)
select disc.id, a.nome, a.slug, a.ordem
from disc
join (
  values
    -- Língua Inglesa
    ('ingles', 'Compreensão e Interpretação de Textos', 'interpretacao-ingles', 1),
    ('ingles', 'Vocabulário, Sinônimos e Falsos Cognatos', 'vocabulario-ingles', 2),
    ('ingles', 'Gramática, Tempos Verbais e Pronomes', 'gramatica-ingles', 3),
    ('ingles', 'Conectivos e Referência Textual', 'conectivos-ingles', 4),

    -- Estatística e Probabilidade
    ('estatistica', 'Estatística Descritiva (Média, Mediana, Quartis, Boxplot)', 'estatistica-descritiva', 1),
    ('estatistica', 'Probabilidade e Distribuições (Binomial, Normal)', 'distribuicoes-probabilidade', 2),
    ('estatistica', 'Inferência Estatística e Testes de Hipóteses', 'inferencia-estatistica', 3)
) as a(disc_slug, nome, slug, ordem)
  on disc.slug = a.disc_slug
on conflict (disciplina_id, slug) do nothing;
