export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type EstiloBanca = "multipla_escolha" | "certo_errado" | "misto";
export type TipoQuestao = "multipla_escolha" | "certo_errado";
export type StatusQuestao =
  | "rascunho"
  | "em_revisao"
  | "ativa"
  | "anulada"
  | "desativada";
export type DificuldadeQuestao = "facil" | "media" | "dificil";
export type PlanoUsuario = "free" | "pro_mensal" | "pro_anual" | "reta_final";
export type StatusImportacao =
  | "pendente"
  | "processando"
  | "em_revisao"
  | "publicada"
  | "erro";
export type FonteProva = "oficial_banca" | "oficial_orgao";
export type StatusDireitos =
  | "pendente"
  | "oficial_banca"
  | "dominio_publico"
  | "terceiro_autorizado"
  | "terceiro_revisar";
export type TratamentoTextoApoio =
  | "pendente"
  | "integral"
  | "resumido"
  | "substituido"
  | "so_referencia";
export type TratamentoMidia =
  | "pendente"
  | "integral"
  | "redesenhado"
  | "substituido"
  | "so_referencia";

export interface AlternativaItem {
  letra: string;
  texto: string;
}

export interface Database {
  public: {
    Tables: {
      bancas: {
        Row: {
          id: string;
          nome: string;
          sigla: string;
          slug: string;
          estilo: EstiloBanca;
          descricao: string | null;
          ativa: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          nome: string;
          sigla: string;
          slug: string;
          estilo?: EstiloBanca;
          descricao?: string | null;
          ativa?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          nome?: string;
          sigla?: string;
          slug?: string;
          estilo?: EstiloBanca;
          descricao?: string | null;
          ativa?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      concursos: {
        Row: {
          id: string;
          nome: string;
          orgao: string;
          cargo: string | null;
          ano: number;
          esfera: "federal" | "estadual" | "municipal" | null;
          uf: string | null;
          banca_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          nome: string;
          orgao: string;
          cargo?: string | null;
          ano: number;
          esfera?: "federal" | "estadual" | "municipal" | null;
          uf?: string | null;
          banca_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          nome?: string;
          orgao?: string;
          cargo?: string | null;
          ano?: number;
          esfera?: "federal" | "estadual" | "municipal" | null;
          uf?: string | null;
          banca_id?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      provas: {
        Row: {
          id: string;
          concurso_id: string | null;
          banca_id: string;
          titulo: string;
          caderno: string;
          ano: number;
          nivel: "fundamental" | "medio" | "superior" | null;
          pdf_prova_path: string | null;
          pdf_gabarito_path: string | null;
          fonte_tipo: FonteProva | null;
          url_oficial_prova: string | null;
          url_oficial_gabarito: string | null;
          baixado_em: string | null;
          hash_pdf_prova: string | null;
          hash_pdf_gabarito: string | null;
          descoberta_via: string | null;
          status_importacao: StatusImportacao;
          total_questoes_extraidas: number;
          observacoes_importacao: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          concurso_id?: string | null;
          banca_id: string;
          titulo: string;
          caderno?: string;
          ano: number;
          nivel?: "fundamental" | "medio" | "superior" | null;
          pdf_prova_path?: string | null;
          pdf_gabarito_path?: string | null;
          fonte_tipo?: FonteProva | null;
          url_oficial_prova?: string | null;
          url_oficial_gabarito?: string | null;
          baixado_em?: string | null;
          hash_pdf_prova?: string | null;
          hash_pdf_gabarito?: string | null;
          descoberta_via?: string | null;
          status_importacao?: StatusImportacao;
          total_questoes_extraidas?: number;
          observacoes_importacao?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          concurso_id?: string | null;
          banca_id?: string;
          titulo?: string;
          caderno?: string;
          ano?: number;
          nivel?: "fundamental" | "medio" | "superior" | null;
          pdf_prova_path?: string | null;
          pdf_gabarito_path?: string | null;
          fonte_tipo?: FonteProva | null;
          url_oficial_prova?: string | null;
          url_oficial_gabarito?: string | null;
          baixado_em?: string | null;
          hash_pdf_prova?: string | null;
          hash_pdf_gabarito?: string | null;
          descoberta_via?: string | null;
          status_importacao?: StatusImportacao;
          total_questoes_extraidas?: number;
          observacoes_importacao?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      disciplinas: {
        Row: {
          id: string;
          nome: string;
          slug: string;
          icone: string | null;
          ordem: number;
          ativa: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          nome: string;
          slug: string;
          icone?: string | null;
          ordem?: number;
          ativa?: boolean;
          created_at?: string;
        };
        Update: {
          nome?: string;
          slug?: string;
          icone?: string | null;
          ordem?: number;
          ativa?: boolean;
        };
        Relationships: [];
      };
      assuntos: {
        Row: {
          id: string;
          disciplina_id: string;
          parent_id: string | null;
          nome: string;
          slug: string;
          ordem: number;
          ativa: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          disciplina_id: string;
          parent_id?: string | null;
          nome: string;
          slug: string;
          ordem?: number;
          ativa?: boolean;
          created_at?: string;
        };
        Update: {
          disciplina_id?: string;
          parent_id?: string | null;
          nome?: string;
          slug?: string;
          ordem?: number;
          ativa?: boolean;
        };
        Relationships: [];
      };
      textos_apoio: {
        Row: {
          id: string;
          prova_id: string | null;
          titulo: string | null;
          conteudo: string;
          fonte: string | null;
          status_direitos: StatusDireitos;
          fonte_url: string | null;
          tratamento: TratamentoTextoApoio;
          created_at: string;
        };
        Insert: {
          id?: string;
          prova_id?: string | null;
          titulo?: string | null;
          conteudo: string;
          fonte?: string | null;
          status_direitos?: StatusDireitos;
          fonte_url?: string | null;
          tratamento?: TratamentoTextoApoio;
          created_at?: string;
        };
        Update: {
          prova_id?: string | null;
          titulo?: string | null;
          conteudo?: string;
          fonte?: string | null;
          status_direitos?: StatusDireitos;
          fonte_url?: string | null;
          tratamento?: TratamentoTextoApoio;
        };
        Relationships: [];
      };
      questoes: {
        Row: {
          id: string;
          prova_id: string | null;
          banca_id: string;
          disciplina_id: string;
          assunto_id: string | null;
          texto_apoio_id: string | null;
          numero_na_prova: number | null;
          ano: number;
          tipo: TipoQuestao;
          origem?: "oficial" | "ia_inedita";
          enunciado: string;
          alternativas: AlternativaItem[];
          gabarito: string;
          anulada: boolean;
          possui_imagem: boolean;
          comentario_professor: string | null;
          erros_alternativas: Record<string, string> | null;
          dificuldade: DificuldadeQuestao | null;
          fundamento_normativo: string | null;
          gerado_por_modelo: string | null;
          classificacao_confianca: number | null;
          classificacao_status: "sugerida" | "pendente" | "confirmada";
          classificacao_justificativa: string | null;
          status: StatusQuestao;
          hash_enunciado: string;
          revisado_por: string | null;
          revisado_em: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          prova_id?: string | null;
          banca_id: string;
          disciplina_id: string;
          assunto_id?: string | null;
          texto_apoio_id?: string | null;
          numero_na_prova?: number | null;
          ano: number;
          tipo?: TipoQuestao;
          origem?: "oficial" | "ia_inedita";
          enunciado: string;
          alternativas: AlternativaItem[];
          gabarito: string;
          anulada?: boolean;
          possui_imagem?: boolean;
          comentario_professor?: string | null;
          erros_alternativas?: Record<string, string> | null;
          dificuldade?: DificuldadeQuestao | null;
          fundamento_normativo?: string | null;
          gerado_por_modelo?: string | null;
          classificacao_confianca?: number | null;
          classificacao_status?: "sugerida" | "pendente" | "confirmada";
          classificacao_justificativa?: string | null;
          status?: StatusQuestao;
          hash_enunciado: string;
          revisado_por?: string | null;
          revisado_em?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          prova_id?: string | null;
          banca_id?: string;
          disciplina_id?: string;
          assunto_id?: string | null;
          texto_apoio_id?: string | null;
          numero_na_prova?: number | null;
          ano?: number;
          tipo?: TipoQuestao;
          origem?: "oficial" | "ia_inedita";
          enunciado?: string;
          alternativas?: AlternativaItem[];
          gabarito?: string;
          anulada?: boolean;
          possui_imagem?: boolean;
          comentario_professor?: string | null;
          erros_alternativas?: Record<string, string> | null;
          dificuldade?: DificuldadeQuestao | null;
          fundamento_normativo?: string | null;
          gerado_por_modelo?: string | null;
          classificacao_confianca?: number | null;
          classificacao_status?: "sugerida" | "pendente" | "confirmada";
          classificacao_justificativa?: string | null;
          status?: StatusQuestao;
          hash_enunciado?: string;
          revisado_por?: string | null;
          revisado_em?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      questao_midias: {
        Row: {
          id: string;
          questao_id: string;
          tipo: "imagem" | "tabela" | "grafico";
          storage_path: string;
          legenda: string | null;
          status_direitos: StatusDireitos;
          fonte: string | null;
          fonte_url: string | null;
          tratamento: TratamentoMidia;
          ordem: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          questao_id: string;
          tipo: "imagem" | "tabela" | "grafico";
          storage_path: string;
          legenda?: string | null;
          status_direitos?: StatusDireitos;
          fonte?: string | null;
          fonte_url?: string | null;
          tratamento?: TratamentoMidia;
          ordem?: number;
          created_at?: string;
        };
        Update: {
          tipo?: "imagem" | "tabela" | "grafico";
          storage_path?: string;
          legenda?: string | null;
          status_direitos?: StatusDireitos;
          fonte?: string | null;
          fonte_url?: string | null;
          tratamento?: TratamentoMidia;
          ordem?: number;
        };
        Relationships: [];
      };
      simulados: {
        Row: {
          id: string;
          slug: string;
          titulo: string;
          descricao: string | null;
          banca_id: string | null;
          disciplina_id: string | null;
          prova_id: string | null;
          questoes_ids: string[];
          tempo_sugerido_min: number;
          is_pro_only: boolean;
          destaque: boolean;
          ativo: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          titulo: string;
          descricao?: string | null;
          banca_id?: string | null;
          disciplina_id?: string | null;
          prova_id?: string | null;
          questoes_ids?: string[];
          tempo_sugerido_min?: number;
          is_pro_only?: boolean;
          destaque?: boolean;
          ativo?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          slug?: string;
          titulo?: string;
          descricao?: string | null;
          banca_id?: string | null;
          disciplina_id?: string | null;
          prova_id?: string | null;
          questoes_ids?: string[];
          tempo_sugerido_min?: number;
          is_pro_only?: boolean;
          destaque?: boolean;
          ativo?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      perfis: {
        Row: {
          id: string;
          nome: string | null;
          email: string | null;
          plano: PlanoUsuario;
          plano_expira_em: string | null;
          is_admin: boolean;
          questoes_hoje_count: number;
          questoes_hoje_data: string;
          ia_geracoes_hoje_count: number;
          ia_geracoes_hoje_data: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          nome?: string | null;
          email?: string | null;
          plano?: PlanoUsuario;
          plano_expira_em?: string | null;
          is_admin?: boolean;
          questoes_hoje_count?: number;
          questoes_hoje_data?: string;
          ia_geracoes_hoje_count?: number;
          ia_geracoes_hoje_data?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          nome?: string | null;
          email?: string | null;
          plano?: PlanoUsuario;
          plano_expira_em?: string | null;
          is_admin?: boolean;
          questoes_hoje_count?: number;
          questoes_hoje_data?: string;
          ia_geracoes_hoje_count?: number;
          ia_geracoes_hoje_data?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      respostas_usuarios: {
        Row: {
          id: string;
          user_id: string;
          questao_id: string;
          simulado_id: string | null;
          alternativa_marcada: string;
          acertou: boolean;
          tempo_segundos: number | null;
          respondido_em: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          questao_id: string;
          simulado_id?: string | null;
          alternativa_marcada: string;
          acertou: boolean;
          tempo_segundos?: number | null;
          respondido_em?: string;
        };
        Update: never;
        Relationships: [];
      };
      reportes_questoes: {
        Row: {
          id: string;
          questao_id: string;
          user_id: string | null;
          motivo:
            | "gabarito_errado"
            | "enunciado_cortado"
            | "imagem_ausente"
            | "questao_anulada"
            | "classificacao_errada"
            | "outro";
          detalhes: string | null;
          status: "aberto" | "em_analise" | "resolvido" | "descartado";
          created_at: string;
        };
        Insert: {
          id?: string;
          questao_id: string;
          user_id?: string | null;
          motivo:
            | "gabarito_errado"
            | "enunciado_cortado"
            | "imagem_ausente"
            | "questao_anulada"
            | "classificacao_errada"
            | "outro";
          detalhes?: string | null;
          status?: "aberto" | "em_analise" | "resolvido" | "descartado";
          created_at?: string;
        };
        Update: {
          status?: "aberto" | "em_analise" | "resolvido" | "descartado";
        };
        Relationships: [];
      };
    };
    Views: {
      questoes_publicas: {
        Row: {
          id: string;
          prova_id: string | null;
          banca_id: string;
          disciplina_id: string;
          assunto_id: string | null;
          texto_apoio_id: string | null;
          numero_na_prova: number | null;
          ano: number;
          tipo: TipoQuestao;
          origem?: "oficial" | "ia_inedita";
          enunciado: string;
          alternativas: AlternativaItem[];
          gabarito: string;
          anulada: boolean;
          possui_imagem: boolean;
          comentario_professor: string | null;
          erros_alternativas: Record<string, string> | null;
          dificuldade: DificuldadeQuestao | null;
          created_at: string;
        };
        Relationships: [];
      };
    };
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
