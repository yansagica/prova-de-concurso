-- ============================================================================
-- Fase 0 — Migration 004: Permissões de Schema/Tabelas para anon, authenticated e service_role
-- ============================================================================

grant usage on schema public to anon, authenticated, service_role;

-- Acesso completo ao backend (service_role)
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant execute on all functions in schema public to anon, authenticated, service_role;

-- Leitura pública (filtrada pelas políticas RLS)
grant select on
  public.bancas,
  public.concursos,
  public.provas,
  public.disciplinas,
  public.assuntos,
  public.textos_apoio,
  public.questao_midias,
  public.simulados,
  public.questoes_publicas
to anon, authenticated;

-- Tabelas de usuário autenticado (filtradas pelas políticas RLS)
grant select, update on public.perfis to authenticated;
grant select, insert on public.respostas_usuarios to authenticated;
grant select, insert on public.reportes_questoes to authenticated, anon;

-- Acesso administrativo (controlado pelas políticas RLS is_admin())
grant all on
  public.bancas,
  public.concursos,
  public.provas,
  public.disciplinas,
  public.assuntos,
  public.textos_apoio,
  public.questoes,
  public.questao_midias,
  public.simulados,
  public.reportes_questoes
to authenticated;
