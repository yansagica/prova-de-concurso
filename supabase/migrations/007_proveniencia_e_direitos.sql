-- ============================================================================
-- Migration 007: Proveniência da fonte oficial e classificação de direitos
-- ============================================================================
-- Objetivo: registrar de onde cada PDF veio e impedir a publicação de prova
-- sem proveniência oficial. Agregadores podem ser usados para descoberta,
-- mas não como fonte dos arquivos importados.

alter table public.provas
  add column if not exists fonte_tipo text
    check (fonte_tipo in ('oficial_banca', 'oficial_orgao')),
  add column if not exists url_oficial_prova text,
  add column if not exists url_oficial_gabarito text,
  add column if not exists baixado_em timestamptz,
  add column if not exists hash_pdf_prova text,
  add column if not exists hash_pdf_gabarito text,
  add column if not exists descoberta_via text;

comment on column public.provas.fonte_tipo is
  'Origem oficial do PDF importado: banca ou órgão público.';
comment on column public.provas.descoberta_via is
  'Onde a prova foi descoberta. Não representa a fonte do arquivo.';
comment on column public.provas.hash_pdf_prova is
  'SHA-256 do PDF oficial da prova importado.';
comment on column public.provas.hash_pdf_gabarito is
  'SHA-256 do PDF oficial do gabarito importado.';

-- NOT VALID preserva provas antigas ainda não regularizadas, mas a trava
-- passa a valer para qualquer inserção/atualização posterior.
alter table public.provas
  add constraint provas_publicada_com_proveniencia
  check (
    status_importacao <> 'publicada'
    or (
      fonte_tipo in ('oficial_banca', 'oficial_orgao')
      and nullif(btrim(url_oficial_prova), '') is not null
      and nullif(btrim(url_oficial_gabarito), '') is not null
      and baixado_em is not null
      and nullif(btrim(hash_pdf_prova), '') is not null
      and nullif(btrim(hash_pdf_gabarito), '') is not null
    )
  ) not valid;

-- Textos de apoio podem conter obra de terceiro. O padrão é pendente para
-- que a publicação exija classificação explícita no painel administrativo.
alter table public.textos_apoio
  add column if not exists status_direitos text not null default 'pendente'
    check (
      status_direitos in (
        'pendente',
        'oficial_banca',
        'dominio_publico',
        'terceiro_autorizado',
        'terceiro_revisar'
      )
    ),
  add column if not exists fonte_url text,
  add column if not exists tratamento text not null default 'pendente'
    check (
      tratamento in (
        'pendente',
        'integral',
        'resumido',
        'substituido',
        'so_referencia'
      )
    );

comment on column public.textos_apoio.status_direitos is
  'Classificação editorial/de direitos do texto de apoio antes da publicação.';

-- Mídias recortadas da prova também precisam de classificação explícita.
alter table public.questao_midias
  add column if not exists status_direitos text not null default 'pendente'
    check (
      status_direitos in (
        'pendente',
        'oficial_banca',
        'dominio_publico',
        'terceiro_autorizado',
        'terceiro_revisar'
      )
    ),
  add column if not exists fonte text,
  add column if not exists fonte_url text,
  add column if not exists tratamento text not null default 'pendente'
    check (
      tratamento in (
        'pendente',
        'integral',
        'redesenhado',
        'substituido',
        'so_referencia'
      )
    );

comment on column public.questao_midias.status_direitos is
  'Classificação editorial/de direitos da mídia antes da publicação.';

-- Questões inéditas devem guardar o fundamento usado pelo gerador e o modelo
-- responsável, permanecendo em revisão até aprovação administrativa.
alter table public.questoes
  add column if not exists fundamento_normativo text,
  add column if not exists gerado_por_modelo text;

comment on column public.questoes.fundamento_normativo is
  'Dispositivo legal, súmula ou fonte oficial que fundamenta questão inédita.';
comment on column public.questoes.gerado_por_modelo is
  'Modelo de IA usado para gerar questão inédita, quando aplicável.';

create index if not exists idx_provas_proveniencia_pendente
  on public.provas (status_importacao, fonte_tipo)
  where fonte_tipo is null or url_oficial_prova is null;

create index if not exists idx_textos_apoio_status_direitos
  on public.textos_apoio (prova_id, status_direitos);

create index if not exists idx_questao_midias_status_direitos
  on public.questao_midias (questao_id, status_direitos);
