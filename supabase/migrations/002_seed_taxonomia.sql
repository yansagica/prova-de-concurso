-- ============================================================================
-- Fase 0 — Migration 002: Seed da Taxonomia Controlada (Bancas, Disciplinas, Assuntos)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Bancas Organizadoras Principais
-- ----------------------------------------------------------------------------
insert into public.bancas (nome, sigla, slug, estilo, descricao)
values
  ('Fundação Getulio Vargas', 'FGV', 'fgv', 'multipla_escolha', 'Conhecida por enunciados interpretativos e casos práticos longos.'),
  ('Cebraspe (Cespe)', 'Cebraspe', 'cebraspe', 'misto', 'Tradicional no modelo Certo/Errado (uma errada anula uma certa) e múltipla escolha.'),
  ('Fundação Cesgranrio', 'Cesgranrio', 'cesgranrio', 'multipla_escolha', 'Banca principal de concursos bancários e estatais (BB, Caixa, Petrobras, CNU).'),
  ('Fundação Vunesp', 'Vunesp', 'vunesp', 'multipla_escolha', 'Forte presença em concursos de São Paulo, tribunais e prefeituras.'),
  ('Fundação Carlos Chagas', 'FCC', 'fcc', 'multipla_escolha', 'Tradicional em tribunais, TRTs, TRFs e áreas fiscais.'),
  ('Instituto Brasileiro de Formação e Capacitação', 'IBFC', 'ibfc', 'multipla_escolha', 'Banca recorrente em concursos estaduais, segurança pública e saúde.'),
  ('Instituto AOCP', 'Instituto AOCP', 'aocp', 'multipla_escolha', 'Ampla atuação em concursos municipais, estaduais e Ebserh.'),
  ('Instituto Quadrix', 'Quadrix', 'quadrix', 'misto', 'Forte em conselhos de fiscalização profissional e editais regionais.'),
  ('Instituto Idecan', 'Idecan', 'idecan', 'multipla_escolha', 'Atuação em concursos federais, estaduais e áreas policiais.'),
  ('Instituto Americano de Desenvolvimento', 'IADES', 'iades', 'multipla_escolha', 'Recorrente no Distrito Federal e concursos estaduais.')
on conflict (slug) do nothing;

-- ----------------------------------------------------------------------------
-- 2. Disciplinas Fixas (A IA só pode escolher dentro desta lista)
-- ----------------------------------------------------------------------------
insert into public.disciplinas (nome, slug, icone, ordem)
values
  ('Língua Portuguesa', 'portugues', 'BookOpen', 1),
  ('Direito Constitucional', 'direito-constitucional', 'Scale', 2),
  ('Direito Administrativo', 'direito-administrativo', 'Landmark', 3),
  ('Direito Civil', 'direito-civil', 'FileText', 4),
  ('Direito Processual Civil', 'direito-processual-civil', 'Gavel', 5),
  ('Direito Penal', 'direito-penal', 'ShieldAlert', 6),
  ('Informática', 'informatica', 'Laptop', 7),
  ('Raciocínio Lógico e Matemática', 'raciocinio-logico', 'Calculator', 8),
  ('Conhecimentos Bancários', 'conhecimentos-bancarios', 'Building2', 9),
  ('Administração Pública e Geral', 'administracao', 'Briefcase', 10),
  ('AFO e Contabilidade Pública', 'afo-contabilidade', 'BarChart3', 11),
  ('Legislação e Ética no Serviço Público', 'legislacao-etica', 'CheckSquare', 12),
  ('Atualidades', 'atualidades', 'Globe', 13),
  ('Outras (Revisar)', 'outras', 'HelpCircle', 99)
on conflict (slug) do nothing;

-- ----------------------------------------------------------------------------
-- 3. Assuntos por Disciplina
-- ----------------------------------------------------------------------------
with disc as (
  select id, slug from public.disciplinas
)
insert into public.assuntos (disciplina_id, nome, slug, ordem)
select disc.id, a.nome, a.slug, a.ordem
from disc
join (
  values
    -- Língua Portuguesa
    ('portugues', 'Interpretação de Texto', 'interpretacao-de-texto', 1),
    ('portugues', 'Morfologia e Classes de Palavras', 'morfologia', 2),
    ('portugues', 'Sintaxe (Sujeito, Predicado e Termos)', 'sintaxe', 3),
    ('portugues', 'Concordância Verbal e Nominal', 'concordancia', 4),
    ('portugues', 'Regência Verbal e Crase', 'regencia-e-crase', 5),
    ('portugues', 'Pontuação', 'pontuacao', 6),
    ('portugues', 'Coesão, Coerência e Reescrita de Frases', 'reescrita-e-coesao', 7),
    ('portugues', 'Ortografia e Acentuação', 'ortografia-e-acentuacao', 8),

    -- Direito Constitucional
    ('direito-constitucional', 'Princípios Fundamentais', 'principios-fundamentais', 1),
    ('direito-constitucional', 'Direitos e Garantias Fundamentais', 'direitos-fundamentais', 2),
    ('direito-constitucional', 'Organização do Estado', 'organizacao-do-estado', 3),
    ('direito-constitucional', 'Administração Pública na CF/88', 'administracao-publica-cf', 4),
    ('direito-constitucional', 'Poder Executivo, Legislativo e Judiciário', 'organizacao-dos-poderes', 5),
    ('direito-constitucional', 'Controle de Constitucionalidade', 'controle-constitucionalidade', 6),

    -- Direito Administrativo
    ('direito-administrativo', 'Princípios da Administração Pública', 'principios-adm', 1),
    ('direito-administrativo', 'Poderes Administrativos', 'poderes-administrativos', 2),
    ('direito-administrativo', 'Atos Administrativos', 'atos-administrativos', 3),
    ('direito-administrativo', 'Organização Administrativa (Direta e Indireta)', 'organizacao-administrativa', 4),
    ('direito-administrativo', 'Licitações e Contratos (Lei 14.133/2021)', 'licitacoes-e-contratos', 5),
    ('direito-administrativo', 'Agentes Públicos e Lei 8.112/1990', 'agentes-publicos', 6),
    ('direito-administrativo', 'Responsabilidade Civil do Estado', 'responsabilidade-civil-estado', 7),
    ('direito-administrativo', 'Improbidade Administrativa (Lei 8.429/1992)', 'improbidade-administrativa', 8),

    -- Direito Civil
    ('direito-civil', 'LINDB (Lei de Introdução às Normas do Direito Brasileiro)', 'lindb', 1),
    ('direito-civil', 'Pessoas Naturais e Jurídicas', 'pessoas-naturais-juridicas', 2),
    ('direito-civil', 'Bens e Fatos Jurídicos', 'bens-e-fatos-juridicos', 3),
    ('direito-civil', 'Negócio Jurídico, Prescrição e Decadência', 'negocio-juridico-prescricao', 4),
    ('direito-civil', 'Direito das Obrigações', 'obrigacoes', 5),
    ('direito-civil', 'Contratos em Espécie', 'contratos', 6),
    ('direito-civil', 'Responsabilidade Civil', 'responsabilidade-civil', 7),
    ('direito-civil', 'Direitos Reais', 'direitos-reais', 8),
    ('direito-civil', 'Direito de Família e Sucessões', 'familia-e-sucessoes', 9),

    -- Direito Processual Civil
    ('direito-processual-civil', 'Normas Fundamentais e Jurisdição', 'normas-fundamentais-cpc', 1),
    ('direito-processual-civil', 'Competência e Partes', 'competencia-e-partes', 2),
    ('direito-processual-civil', 'Atos Processuais e Prazos', 'atos-processuais', 3),
    ('direito-processual-civil', 'Tutela Provisória', 'tutela-provisoria', 4),
    ('direito-processual-civil', 'Procedimento Comum e Provas', 'procedimento-comum', 5),
    ('direito-processual-civil', 'Recursos e Cumprimento de Sentença', 'recursos-cpc', 6),

    -- Direito Penal
    ('direito-penal', 'Aplicação da Lei Penal', 'aplicacao-lei-penal', 1),
    ('direito-penal', 'Teoria do Crime (Fato Típico, Ilicitude, Culpabilidade)', 'teoria-do-crime', 2),
    ('direito-penal', 'Concurso de Pessoas e Penas', 'concurso-e-penas', 3),
    ('direito-penal', 'Crimes contra a Administração Pública', 'crimes-contra-adm-publica', 4),
    ('direito-penal', 'Crimes contra o Patrimônio e a Pessoa', 'crimes-patrimonio-pessoa', 5),

    -- Informática
    ('informatica', 'Sistemas Operacionais (Windows e Linux)', 'sistemas-operacionais', 1),
    ('informatica', 'Pacote Office e LibreOffice (Word, Excel, Calc)', 'suites-escritorio', 2),
    ('informatica', 'Redes de Computadores e Internet', 'redes-e-internet', 3),
    ('informatica', 'Segurança da Informação e Backup', 'seguranca-da-informacao', 4),
    ('informatica', 'Banco de Dados e Conceitos Gerais de TI', 'banco-de-dados-ti', 5),

    -- Raciocínio Lógico e Matemática
    ('raciocinio-logico', 'Lógica Proposicional e Tabelas-Verdade', 'logica-proposicional', 1),
    ('raciocinio-logico', 'Equivalências e Negações Lógicas', 'equivalencias-e-negacoes', 2),
    ('raciocinio-logico', 'Conjuntos, Porcentagem e Regra de Três', 'porcentagem-regra-de-tres', 3),
    ('raciocinio-logico', 'Análise Combinatória e Probabilidade', 'combinatoria-e-probabilidade', 4),
    ('raciocinio-logico', 'Matemática Financeira', 'matematica-financeira', 5),

    -- Conhecimentos Bancários
    ('conhecimentos-bancarios', 'Sistema Financeiro Nacional (CMN, Bacen, CVM)', 'sistema-financeiro-nacional', 1),
    ('conhecimentos-bancarios', 'Mercado Financeiro e Produtos Bancários', 'produtos-bancarios', 2),
    ('conhecimentos-bancarios', 'Garantias do Sistema Financeiro', 'garantias-financeiras', 3),
    ('conhecimentos-bancarios', 'Lavagem de Dinheiro e Compliance', 'lavagem-de-dinheiro', 4),
    ('conhecimentos-bancarios', 'Pix, Open Finance e Inovação Bancária', 'inovacao-bancaria', 5),

    -- Administração Pública e Geral
    ('administracao', 'Processo Administrativo (PODC)', 'processo-administrativo', 1),
    ('administracao', 'Gestão de Pessoas e Liderança', 'gestao-de-pessoas', 2),
    ('administracao', 'Gestão da Qualidade e Processos', 'gestao-da-qualidade', 3),
    ('administracao', 'Modelos de Administração Pública', 'modelos-adm-publica', 4),

    -- AFO e Contabilidade Pública
    ('afo-contabilidade', 'Orçamento Público e Princípios Orçamentários', 'orcamento-publico', 1),
    ('afo-contabilidade', 'PPA, LDO e LOA', 'ppa-ldo-loa', 2),
    ('afo-contabilidade', 'Receita e Despesa Pública', 'receita-e-despesa', 3),
    ('afo-contabilidade', 'Lei de Responsabilidade Fiscal (LRF)', 'lei-responsabilidade-fiscal', 4),

    -- Legislação e Ética
    ('legislacao-etica', 'Ética no Serviço Público (Decreto 1.171/1994)', 'etica-servico-publico', 1),
    ('legislacao-etica', 'Lei Geral de Proteção de Dados (LGPD)', 'lgpd', 2),
    ('legislacao-etica', 'Lei de Acesso à Informação (LAI)', 'lai', 3),

    -- Atualidades
    ('atualidades', 'Temas Nacionais e Internacionais', 'temas-gerais-atualidades', 1),

    -- Outras
    ('outras', 'Classificação Pendente', 'classificacao-pendente', 1)
) as a(disc_slug, nome, slug, ordem)
  on disc.slug = a.disc_slug
on conflict (disciplina_id, slug) do nothing;
