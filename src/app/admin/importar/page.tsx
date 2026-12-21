"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Sparkles,
  CheckCircle2,
  Database,
  AlertCircle,
  Loader2,
  Image as ImageIcon,
  Ban,
  Save,
  Send,
  RefreshCw,
  BookOpen,
  Trash2,
  AlertTriangle,
} from "lucide-react";
import { detectarConflitoComentario } from "@/lib/importador/comentario-validator";
import { CustomSelect } from "@/components/admin/custom-select";
import { PdfDropzone } from "@/components/admin/pdf-dropzone";
import { QuestaoMidiaUploader } from "@/components/admin/questao-midia-uploader";

interface BancaOption {
  id: string;
  nome: string;
  sigla: string;
  slug: string;
  estilo?: string;
}

interface DisciplinaOption {
  id: string;
  nome: string;
  slug: string;
}

interface AssuntoOption {
  id: string;
  disciplina_id: string;
  parent_id?: string | null;
  nome: string;
  slug: string;
}

interface ProvaResumo {
  id: string;
  titulo: string;
  caderno: string;
  ano: number;
  status_importacao: string;
  total_questoes_extraidas: number;
  fonte_tipo?: string | null;
  url_oficial_prova?: string | null;
  url_oficial_gabarito?: string | null;
  descoberta_via?: string | null;
  bancas?: { sigla: string } | null;
}

interface TextoApoioItem {
  id: string;
  titulo: string | null;
  conteudo: string;
  fonte: string | null;
  status_direitos?: string;
  fonte_url?: string | null;
  tratamento?: string;
}

interface QuestaoStaging {
  id: string;
  numero_na_prova: number | null;
  tipo: "multipla_escolha" | "certo_errado";
  disciplina_id: string;
  assunto_id: string | null;
  classificacao_confianca?: number | null;
  classificacao_status?: string | null;
  classificacao_justificativa?: string | null;
  texto_apoio_id: string | null;
  enunciado: string;
  alternativas: Array<{ letra: string; texto: string }>;
  gabarito: string;
  anulada: boolean;
  possui_imagem: boolean;
  comentario_professor: string | null;
  status: string;
}

interface ResumoExtracao {
  totalExtraidas: number;
  inseridas: number;
  duplicadas: number;
  comImagem: number;
  anuladas: number;
  conflitosCorrigidos?: number;
}

export default function AdminImportarPage() {
  const [bancas, setBancas] = useState<BancaOption[]>([]);
  const [disciplinas, setDisciplinas] = useState<DisciplinaOption[]>([]);
  const [assuntos, setAssuntos] = useState<AssuntoOption[]>([]);
  const [provasRecentes, setProvasRecentes] = useState<ProvaResumo[]>([]);

  // Formulário de upload
  const [bancaId, setBancaId] = useState("");
  const [orgao, setOrgao] = useState("");
  const [cargo, setCargo] = useState("");
  const [ano, setAno] = useState("2025");
  const [caderno, setCaderno] = useState("Unico");
  const [nivel, setNivel] = useState<"fundamental" | "medio" | "superior">("superior");
  const [questaoInicio, setQuestaoInicio] = useState("");
  const [questaoFim, setQuestaoFim] = useState("");
  const [provaPdf, setProvaPdf] = useState<File | null>(null);
  const [gabaritoPdf, setGabaritoPdf] = useState<File | null>(null);
  const [fonteTipo, setFonteTipo] = useState<"oficial_banca" | "oficial_orgao">(
    "oficial_banca"
  );
  const [urlOficialProva, setUrlOficialProva] = useState("");
  const [urlOficialGabarito, setUrlOficialGabarito] = useState("");
  const [descobertaVia, setDescobertaVia] = useState("");
  const [disciplinaFocoSlug, setDisciplinaFocoSlug] = useState("");

  // Estados de execução
  const [carregandoTaxonomia, setCarregandoTaxonomia] = useState(true);
  const [importando, setImportando] = useState(false);
  const [publicando, setPublicando] = useState(false);
  const [excluindoProvaId, setExcluindoProvaId] = useState<string | null>(null);
  const [salvandoQuestaoId, setSalvandoQuestaoId] = useState<string | null>(null);
  const [regerandoQuestaoId, setRegerandoQuestaoId] = useState<string | null>(null);
  const [corrigindoConflitos, setCorrigindoConflitos] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [avisoSucesso, setAvisoSucesso] = useState<string | null>(null);

  // Revisão atual
  const [provaAtual, setProvaAtual] = useState<ProvaResumo | null>(null);
  const [resumoExtracao, setResumoExtracao] = useState<ResumoExtracao | null>(null);
  const [questoes, setQuestoes] = useState<QuestaoStaging[]>([]);
  const [textosApoio, setTextosApoio] = useState<TextoApoioItem[]>([]);
  const [editandoId, setEditandoId] = useState<string | null>(null);

  async function carregarTaxonomia() {
    setCarregandoTaxonomia(true);
    try {
      const res = await fetch("/api/admin/taxonomia");
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erro ao carregar dados do banco.");
      }
      setBancas(data.bancas ?? []);
      setDisciplinas(data.disciplinas ?? []);
      setAssuntos(data.assuntos ?? []);
      setProvasRecentes(data.provas ?? []);
      if (data.bancas?.length > 0 && !bancaId) {
        setBancaId(data.bancas[0].id);
      }
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar taxonomia.");
    } finally {
      setCarregandoTaxonomia(false);
    }
  }

  useEffect(() => {
    carregarTaxonomia();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const disciplinaNomeMap = useMemo(
    () => new Map(disciplinas.map((d) => [d.id, d.nome])),
    [disciplinas]
  );

  const assuntoNomeMap = useMemo(
    () => new Map(assuntos.map((a) => [a.id, a.nome])),
    [assuntos]
  );

  const textoApoioMap = useMemo(
    () => new Map(textosApoio.map((t) => [t.id, t])),
    [textosApoio]
  );

  async function handleImportar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setAvisoSucesso(null);

    if (!provaPdf || !gabaritoPdf) {
      setErro("Selecione o PDF da prova e o PDF do gabarito oficial.");
      return;
    }
    if (!bancaId || !orgao.trim()) {
      setErro("Selecione a banca e informe o órgão do concurso.");
      return;
    }
    if (!urlOficialProva.trim() || !urlOficialGabarito.trim()) {
      setErro(
        "Informe as URLs oficiais da prova e do gabarito. Use agregadores apenas para descoberta."
      );
      return;
    }

    setImportando(true);
    try {
      const fd = new FormData();
      fd.append("provaPdf", provaPdf);
      fd.append("gabaritoPdf", gabaritoPdf);
      fd.append("bancaId", bancaId);
      fd.append("orgao", orgao.trim());
      fd.append("cargo", cargo.trim());
      fd.append("ano", ano.trim());
      fd.append("caderno", caderno.trim() || "Unico");
      fd.append("nivel", nivel);
      fd.append("fonteTipo", fonteTipo);
      fd.append("urlOficialProva", urlOficialProva.trim());
      fd.append("urlOficialGabarito", urlOficialGabarito.trim());
      if (descobertaVia.trim()) fd.append("descobertaVia", descobertaVia.trim());
      if (disciplinaFocoSlug) fd.append("disciplinaFocoSlug", disciplinaFocoSlug);
      if (questaoInicio.trim()) fd.append("questaoInicio", questaoInicio.trim());
      if (questaoFim.trim()) fd.append("questaoFim", questaoFim.trim());

      const res = await fetch("/api/admin/importar", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Falha ao processar os PDFs.");
      }

      setProvaAtual(data.prova);
      setResumoExtracao(data.resumo);
      setQuestoes(data.questoes ?? []);
      setTextosApoio(data.textosApoio ?? []);
      setAvisoSucesso(
        `Lote concluído: ${data.resumo.inseridas} nova(s) questão(ões) salvas em revisão (${data.questoes?.length ?? 0} no total desta prova).`
      );
      await carregarTaxonomia();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro na importação.");
    } finally {
      setImportando(false);
    }
  }

  async function carregarProvaParaRevisao(provaId: string) {
    setErro(null);
    setAvisoSucesso(null);
    setResumoExtracao(null);
    try {
      const res = await fetch(`/api/admin/provas/${provaId}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erro ao carregar prova.");
      }
      setProvaAtual(data.prova);
      setQuestoes(data.questoes ?? []);
      setTextosApoio(data.textosApoio ?? []);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar prova.");
    }
  }

  async function salvarQuestao(q: QuestaoStaging) {
    setSalvandoQuestaoId(q.id);
    setErro(null);
    try {
      const res = await fetch(`/api/admin/questoes/${q.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          disciplina_id: q.disciplina_id,
          assunto_id: q.assunto_id,
          gabarito: q.gabarito,
          enunciado: q.enunciado,
          comentario_professor: q.comentario_professor,
          possui_imagem: q.possui_imagem,
          anulada: q.anulada,
          status: q.status,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erro ao salvar questão.");
      }
      setQuestoes((prev) =>
        prev.map((item) =>
          item.id === q.id
            ? { ...item, ...data.questao }
            : item
        )
      );
      setEditandoId(null);
      setAvisoSucesso(`Questão ${q.numero_na_prova ?? ""} atualizada.`);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao salvar questão.");
    } finally {
      setSalvandoQuestaoId(null);
    }
  }

  async function classificarTextoApoio(
    texto: TextoApoioItem,
    patch: Partial<TextoApoioItem>
  ) {
    const atualizado = { ...texto, ...patch };
    setTextosApoio((prev) =>
      prev.map((item) => (item.id === texto.id ? atualizado : item))
    );
    try {
      const res = await fetch(`/api/admin/textos-apoio/${texto.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status_direitos: atualizado.status_direitos ?? "pendente",
          tratamento: atualizado.tratamento ?? "pendente",
          fonte: atualizado.fonte,
          fonte_url: atualizado.fonte_url,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erro ao classificar texto de apoio.");
      }
      setTextosApoio((prev) =>
        prev.map((item) => (item.id === texto.id ? data.textoApoio : item))
      );
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao classificar texto.");
      setTextosApoio((prev) =>
        prev.map((item) => (item.id === texto.id ? texto : item))
      );
    }
  }

  async function handlePublicarProva() {
    if (!provaAtual) return;
    setPublicando(true);
    setErro(null);
    setAvisoSucesso(null);
    try {
      const res = await fetch(`/api/admin/provas/${provaAtual.id}/publicar`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erro ao publicar prova.");
      }
      setAvisoSucesso(
        `Prova publicada! ${data.publicadasCount} questão(ões) de texto agora estão ativas no portal.${
          data.retidasPorDireitos
            ? ` ${data.retidasPorDireitos} ficaram retidas para classificação de direitos do texto de apoio.`
            : ""
        }`
      );
      await carregarProvaParaRevisao(provaAtual.id);
      await carregarTaxonomia();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao publicar prova.");
    } finally {
      setPublicando(false);
    }
  }

  async function handleExcluirProva(p: ProvaResumo) {
    const confirmar = window.confirm(
      `Tem certeza que deseja excluir "${p.titulo}"?\nIsso removerá a prova, todas as questões vinculadas, textos de apoio e os PDFs do Storage.`
    );
    if (!confirmar) return;

    setExcluindoProvaId(p.id);
    setErro(null);
    setAvisoSucesso(null);
    try {
      const res = await fetch(`/api/admin/provas/${p.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erro ao excluir prova.");
      }

      if (provaAtual?.id === p.id) {
        setProvaAtual(null);
        setQuestoes([]);
        setTextosApoio([]);
        setResumoExtracao(null);
      }
      setAvisoSucesso(`Prova "${p.titulo}" e seus arquivos foram removidos.`);
      await carregarTaxonomia();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao excluir prova.");
    } finally {
      setExcluindoProvaId(null);
    }
  }

  async function regerarComentarioQuestao(q: QuestaoStaging, silencioso = false) {
    setRegerandoQuestaoId(q.id);
    if (!silencioso) {
      setErro(null);
      setAvisoSucesso(null);
    }
    try {
      const res = await fetch(`/api/admin/questoes/${q.id}/regerar-comentario`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gabarito: q.gabarito }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erro ao regerar comentário com IA.");
      }
      setQuestoes((prev) =>
        prev.map((item) =>
          item.id === q.id ? { ...item, ...data.questao } : item
        )
      );
      if (!silencioso) {
        setAvisoSucesso(
          `Comentário da Q${q.numero_na_prova ?? ""} regerado com sucesso (${data.modeloUtilizado}).`
        );
      }
      return true;
    } catch (e) {
      if (!silencioso) {
        setErro(
          e instanceof Error ? e.message : "Erro ao regerar comentário."
        );
      }
      return false;
    } finally {
      setRegerandoQuestaoId(null);
    }
  }

  async function corrigirTodosConflitos() {
    const conflitantes = questoes.filter((q) =>
      detectarConflitoComentario({
        tipo: q.tipo,
        gabarito: q.gabarito,
        anulada: q.anulada,
        comentario: q.comentario_professor,
      })
    );
    if (conflitantes.length === 0) return;

    setCorrigindoConflitos(true);
    setErro(null);
    setAvisoSucesso(null);
    let corrigidas = 0;
    for (const q of conflitantes) {
      const ok = await regerarComentarioQuestao(q, true);
      if (ok) corrigidas += 1;
    }
    setCorrigindoConflitos(false);
    setAvisoSucesso(
      `${corrigidas} de ${conflitantes.length} comentário(s) divergente(s) corrigido(s) com IA!`
    );
  }

  function atualizarQuestaoLocal(
    id: string,
    patch: Partial<QuestaoStaging>
  ) {
    setQuestoes((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      {/* Cabeçalho */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div>
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-blue-700">
            Área Administrativa • Fase 1 (Texto + Gabarito)
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
            Importador Automático de Provas (PDF → Banco)
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Suporta provas de Múltipla Escolha (FGV, Cesgranrio, Vunesp...) e Certo/Errado (Cebraspe),
            incluindo gabaritos multi-cargo e importação por faixas para provas longas.
          </p>
        </div>
        <div className="flex gap-2">
        <a href="/admin/taxonomia" className="inline-flex items-center gap-2 self-start rounded-xl bg-blue-900 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-blue-800">
          Cadastrar assuntos
        </a>
        <button
          type="button"
          onClick={carregarTaxonomia}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${carregandoTaxonomia ? "animate-spin" : ""}`} />
          Atualizar
        </button>
        </div>
      </div>

      {erro && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs font-medium text-rose-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{erro}</span>
        </div>
      )}

      {avisoSucesso && (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>{avisoSucesso}</span>
        </div>
      )}

      {/* Formulário + Provas Recentes */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleImportar}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Banca Organizadora
              </label>
              <CustomSelect
                value={bancaId}
                onChange={setBancaId}
                disabled={carregandoTaxonomia}
                placeholder={
                  carregandoTaxonomia ? "Carregando bancas..." : "Selecione a banca"
                }
                searchable
                options={bancas.map((b) => ({
                  value: b.id,
                  label: b.sigla,
                  sublabel: b.nome,
                  badge:
                    b.estilo === "certo_errado"
                      ? "C/E"
                      : b.estilo === "misto"
                        ? "Misto"
                        : "A-E",
                }))}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Órgão / Concurso
              </label>
              <input
                type="text"
                placeholder="Ex: Petrobras, Banco do Brasil..."
                value={orgao}
                onChange={(e) => setOrgao(e.target.value)}
                className="h-10.5 w-full rounded-xl border border-slate-200/90 bg-white px-3.5 text-sm font-medium text-slate-800 shadow-2xs outline-none transition placeholder:font-normal placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Cargo / Ênfase (gabarito)
              </label>
              <input
                type="text"
                placeholder="Ex: Ênfase 1: Administração"
                value={cargo}
                onChange={(e) => setCargo(e.target.value)}
                className="h-10.5 w-full rounded-xl border border-slate-200/90 bg-white px-3.5 text-sm font-medium text-slate-800 shadow-2xs outline-none transition placeholder:font-normal placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-12">
            <div className="col-span-2 sm:col-span-3">
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Nível
              </label>
              <CustomSelect
                value={nivel}
                onChange={(v) =>
                  setNivel(v as "fundamental" | "medio" | "superior")
                }
                options={[
                  { value: "fundamental", label: "Fundamental" },
                  { value: "medio", label: "Médio / Técnico" },
                  { value: "superior", label: "Superior" },
                ]}
              />
            </div>
            <div className="col-span-1 sm:col-span-3">
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Caderno
              </label>
              <input
                type="text"
                placeholder="Unico, Tipo A..."
                value={caderno}
                onChange={(e) => setCaderno(e.target.value)}
                className="h-10.5 w-full rounded-xl border border-slate-200/90 bg-white px-3.5 text-sm font-medium text-slate-800 shadow-2xs outline-none transition placeholder:font-normal placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
              />
            </div>
            <div className="col-span-1 sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Ano
              </label>
              <input
                type="number"
                min={1990}
                max={2035}
                value={ano}
                onChange={(e) => setAno(e.target.value)}
                className="h-10.5 w-full rounded-xl border border-slate-200/90 bg-white px-3 text-sm font-medium text-slate-800 shadow-2xs outline-none transition hover:border-slate-300 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                required
              />
            </div>
            <div className="col-span-1 sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                De (Q)
              </label>
              <input
                type="number"
                min={1}
                placeholder="Ex: 1"
                value={questaoInicio}
                onChange={(e) => setQuestaoInicio(e.target.value)}
                className="h-10.5 w-full rounded-xl border border-slate-200/90 bg-white px-3 text-sm font-medium text-slate-800 shadow-2xs outline-none transition placeholder:font-normal placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
              />
            </div>
            <div className="col-span-1 sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Até (Q)
              </label>
              <input
                type="number"
                min={1}
                placeholder="Ex: 50"
                value={questaoFim}
                onChange={(e) => setQuestaoFim(e.target.value)}
                className="h-10.5 w-full rounded-xl border border-slate-200/90 bg-white px-3 text-sm font-medium text-slate-800 shadow-2xs outline-none transition placeholder:font-normal placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              Disciplina da prova (opcional)
            </label>
            <CustomSelect
              value={disciplinaFocoSlug}
              onChange={setDisciplinaFocoSlug}
              searchable
              options={[
                { value: "", label: "Prova multidisciplinar — IA classifica tudo" },
                ...disciplinas.filter((d) => d.slug !== "outras").map((d) => ({ value: d.slug, label: d.nome })),
              ]}
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Se a faixa importada é de uma disciplina só, selecione para a IA escolher apenas o assunto dentro dela.
            </p>
          </div>

          <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
            <div>
              <p className="text-xs font-bold text-emerald-950">
                Proveniência oficial obrigatória
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-emerald-900/80">
                Baixe os PDFs do site da banca ou do órgão. Sites agregadores
                podem ser usados para descobrir a prova, não como fonte dos
                arquivos.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  Fonte oficial
                </label>
                <CustomSelect
                  value={fonteTipo}
                  onChange={(v) =>
                    setFonteTipo(v as "oficial_banca" | "oficial_orgao")
                  }
                  options={[
                    { value: "oficial_banca", label: "Site oficial da banca" },
                    { value: "oficial_orgao", label: "Site oficial do órgão" },
                  ]}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  Descoberta via (opcional)
                </label>
                <input
                  type="text"
                  placeholder="Ex.: PCI Concursos"
                  value={descobertaVia}
                  onChange={(e) => setDescobertaVia(e.target.value)}
                  className="h-10.5 w-full rounded-xl border border-slate-200/90 bg-white px-3.5 text-sm font-medium text-slate-800 shadow-2xs outline-none transition placeholder:font-normal placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  URL oficial da prova
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://..."
                  value={urlOficialProva}
                  onChange={(e) => setUrlOficialProva(e.target.value)}
                  className="h-10.5 w-full rounded-xl border border-slate-200/90 bg-white px-3.5 text-sm font-medium text-slate-800 shadow-2xs outline-none transition placeholder:font-normal placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  URL oficial do gabarito
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://..."
                  value={urlOficialGabarito}
                  onChange={(e) => setUrlOficialGabarito(e.target.value)}
                  className="h-10.5 w-full rounded-xl border border-slate-200/90 bg-white px-3.5 text-sm font-medium text-slate-800 shadow-2xs outline-none transition placeholder:font-normal placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                />
              </div>
            </div>
          </div>

          <p className="rounded-xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-500">
            <strong className="text-slate-700">Dica para provas longas (ex.: 120 itens do Cebraspe):</strong>{" "}
            use <span className="font-semibold text-slate-700">De (Q) / Até (Q)</span> para importar em
            blocos de 40–50 questões (ex.: <code>1 a 50</code>, depois <code>51 a 85</code>, depois{" "}
            <code>86 a 120</code>). Mantendo os mesmos dados acima, tudo é unido na mesma prova.
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <PdfDropzone
              etapa="Arquivo 1 • Prova"
              titulo="Caderno de Prova Oficial"
              subtitulo="PDF completo com textos de apoio e questões objetivas"
              variante="blue"
              arquivo={provaPdf}
              onChange={setProvaPdf}
            />

            <PdfDropzone
              etapa="Arquivo 2 • Gabarito"
              titulo="Gabarito Oficial Definitivo"
              subtitulo="PDF com a tabela de respostas definitivas e anuladas"
              variante="emerald"
              arquivo={gabaritoPdf}
              onChange={setGabaritoPdf}
            />
          </div>

          <button
            type="submit"
            disabled={importando || carregandoTaxonomia}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-900 px-5 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {importando ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-amber-300" />
                Extraindo prova → Casando gabarito → Gerando comentários...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 text-amber-300" />
                Extrair Prova com IA (Staging)
              </>
            )}
          </button>
        </form>

        {/* Fila de Provas Recentes */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Provas Importadas / Em Revisão
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Clique em uma prova para revisar as questões extraídas ou publicar.
            </p>

            {provasRecentes.length === 0 ? (
              <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center">
                <Database className="h-7 w-7 text-slate-400" />
                <p className="mt-2 text-xs text-slate-500">
                  Nenhuma prova importada ainda. Envie a primeira ao lado!
                </p>
              </div>
            ) : (
              <div className="mt-4 max-h-80 space-y-2 overflow-y-auto pr-1">
                {provasRecentes.map((p) => (
                  <div
                    key={p.id}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl border p-3 transition ${
                      provaAtual?.id === p.id
                        ? "border-blue-600 bg-blue-50/60"
                        : "border-slate-200 bg-slate-50/70 hover:bg-slate-100"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => carregarProvaParaRevisao(p.id)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="truncate text-xs font-bold text-slate-900">
                        {p.titulo}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Caderno {p.caderno} • {p.total_questoes_extraidas} questões
                      </p>
                    </button>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          p.status_importacao === "publicada"
                            ? "bg-emerald-100 text-emerald-800"
                            : p.status_importacao === "erro"
                              ? "bg-rose-100 text-rose-800"
                              : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {p.status_importacao}
                      </span>
                      <button
                        type="button"
                        title="Excluir prova, questões e PDFs"
                        disabled={excluindoProvaId === p.id}
                        onClick={() => handleExcluirProva(p)}
                        className="rounded-lg border border-rose-200 bg-white p-1.5 text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                      >
                        {excluindoProvaId === p.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Painel de Revisão das Questões Extraídas */}
      {provaAtual && (() => {
        const totalConflitos = questoes.filter((q) =>
          detectarConflitoComentario({
            tipo: q.tipo,
            gabarito: q.gabarito,
            anulada: q.anulada,
            comentario: q.comentario_professor,
          })
        ).length;

        return (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
            <div>
              <span className="font-mono text-[11px] font-bold uppercase text-blue-700">
                Revisão antes de publicar • {questoes.length} questão(ões) na prova
              </span>
              <h2 className="text-lg font-extrabold text-slate-900">
                {provaAtual.titulo}
              </h2>
              {resumoExtracao && (
                <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-semibold">
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700">
                    Extraídas neste lote: {resumoExtracao.totalExtraidas}
                  </span>
                  <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-emerald-700">
                    Novas salvas: {resumoExtracao.inseridas}
                  </span>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-600">
                    Duplicadas ignoradas: {resumoExtracao.duplicadas}
                  </span>
                  <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-amber-800">
                    Com imagem (retidas): {resumoExtracao.comImagem}
                  </span>
                  <span className="rounded-lg bg-rose-50 px-2.5 py-1 text-rose-700">
                    Anuladas: {resumoExtracao.anuladas}
                  </span>
                  {(resumoExtracao.conflitosCorrigidos ?? 0) > 0 && (
                    <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-blue-800">
                      Auto-corrigidas pela IA: {resumoExtracao.conflitosCorrigidos}
                    </span>
                  )}
                </div>
              )}

              {totalConflitos > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                  <span>
                    <strong>{totalConflitos} questão(ões)</strong> com comentário divergindo do gabarito oficial.
                  </span>
                  <button
                    type="button"
                    disabled={corrigindoConflitos}
                    onClick={corrigirTodosConflitos}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1 text-[11px] font-bold text-white transition hover:bg-amber-700 disabled:opacity-50"
                  >
                    {corrigindoConflitos ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Sparkles className="h-3 w-3" />
                    )}
                    Corrigir Todas com IA
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={publicando || questoes.length === 0}
              onClick={handlePublicarProva}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              {publicando ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Aprovar e Publicar Questões de Texto
            </button>
          </div>

          <div className="space-y-3">
            {questoes.map((q) => {
              const emEdicao = editandoId === q.id;
              const assuntosDaDisciplina = assuntos.filter(
                (a) => a.disciplina_id === q.disciplina_id
              );
              const textoApoio = q.texto_apoio_id
                ? textoApoioMap.get(q.texto_apoio_id)
                : null;
              const temConflito = detectarConflitoComentario({
                tipo: q.tipo,
                gabarito: q.gabarito,
                anulada: q.anulada,
                comentario: q.comentario_professor,
              });

              return (
                <div
                  key={q.id}
                  className={`rounded-xl border p-4 ${
                    temConflito
                      ? "border-amber-300 bg-amber-50/40"
                      : "border-slate-200 bg-slate-50/70"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-blue-900 px-2.5 py-0.5 font-mono text-xs font-bold text-white">
                        Q{q.numero_na_prova ?? "?"}
                      </span>
                      <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-bold text-slate-700">
                        {disciplinaNomeMap.get(q.disciplina_id) ?? "Disciplina"}
                      </span>
                      {q.assunto_id && (
                        <span className="text-xs text-slate-500">
                          • {assuntoNomeMap.get(q.assunto_id)}
                        </span>
                      )}
                      <span className="rounded-lg bg-slate-200/80 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                        {q.tipo === "certo_errado" ? "Certo / Errado" : "Múltipla Escolha"}
                      </span>
                      <span className="rounded-lg bg-emerald-100 px-2 py-0.5 font-mono text-xs font-bold text-emerald-800">
                        Gabarito: {q.gabarito}
                      </span>
                      {q.classificacao_status === "pendente" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2.5 py-0.5 text-[11px] font-bold text-orange-900" title={q.classificacao_justificativa ?? undefined}>
                          <AlertTriangle className="h-3 w-3" />
                          Classificação pendente{typeof q.classificacao_confianca === "number" ? ` (${Math.round(q.classificacao_confianca * 100)}%)` : ""}
                        </span>
                      )}
                      {temConflito && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                          <AlertTriangle className="h-3 w-3 text-amber-700" />
                          Divergência IA × Gabarito
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {q.possui_imagem && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                          <ImageIcon className="h-3 w-3" />
                          Imagem (retida)
                        </span>
                      )}
                      {q.anulada && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-800">
                          <Ban className="h-3 w-3" />
                          Anulada
                        </span>
                      )}
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          q.status === "ativa"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {q.status}
                      </span>
                      <button
                        type="button"
                        disabled={regerandoQuestaoId === q.id || corrigindoConflitos}
                        onClick={() => regerarComentarioQuestao(q)}
                        title="Regerar comentário ancorado no gabarito oficial"
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition disabled:opacity-50 ${
                          temConflito
                            ? "border-amber-400 bg-amber-500 text-white hover:bg-amber-600"
                            : "border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100"
                        }`}
                      >
                        {regerandoQuestaoId === q.id ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Sparkles className="h-3 w-3" />
                        )}
                        Regerar IA
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditandoId(emEdicao ? null : q.id)}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                      >
                        {emEdicao ? "Fechar" : "Editar"}
                      </button>
                    </div>
                  </div>

                  {!emEdicao ? (
                    <div className="mt-3 space-y-2">
                      {textoApoio && (
                        <details className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">
                          <summary className="flex cursor-pointer items-center gap-1.5 font-bold text-slate-700">
                            <BookOpen className="h-3.5 w-3.5 text-blue-700" />
                            Texto / Comando de Apoio vinculado
                            {textoApoio.titulo ? ` — ${textoApoio.titulo}` : ""}
                          </summary>
                          <p className="mt-2 whitespace-pre-wrap leading-relaxed text-slate-600">
                            {textoApoio.conteudo}
                          </p>
                          {textoApoio.fonte && (
                            <p className="mt-1 text-[11px] italic text-slate-400">
                              Fonte: {textoApoio.fonte}
                            </p>
                          )}
                          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                            <label className="text-[11px] font-bold text-slate-600">
                              Direitos do texto
                              <select
                                value={textoApoio.status_direitos ?? "pendente"}
                                onChange={(e) =>
                                  classificarTextoApoio(textoApoio, {
                                    status_direitos: e.target.value,
                                  })
                                }
                                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-700"
                              >
                                <option value="pendente">Pendente</option>
                                <option value="oficial_banca">Texto da banca/órgão</option>
                                <option value="dominio_publico">Domínio público</option>
                                <option value="terceiro_autorizado">Terceiro autorizado</option>
                                <option value="terceiro_revisar">Terceiro — revisar</option>
                              </select>
                            </label>
                            <label className="text-[11px] font-bold text-slate-600">
                              Tratamento
                              <select
                                value={textoApoio.tratamento ?? "pendente"}
                                onChange={(e) =>
                                  classificarTextoApoio(textoApoio, {
                                    tratamento: e.target.value,
                                  })
                                }
                                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-700"
                              >
                                <option value="pendente">Pendente</option>
                                <option value="integral">Integral</option>
                                <option value="resumido">Resumido</option>
                                <option value="substituido">Substituído</option>
                                <option value="so_referencia">Só referência</option>
                              </select>
                            </label>
                          </div>
                        </details>
                      )}

                      <p className="text-sm leading-relaxed text-slate-800">
                        {q.enunciado}
                      </p>

                      {q.possui_imagem && q.status === "em_revisao" && (
                        <QuestaoMidiaUploader
                          questaoId={q.id}
                          onSuccess={(_url, publicada) => {
                            if (publicada) {
                              atualizarQuestaoLocal(q.id, { status: "ativa" });
                              setAvisoSucesso(
                                `Imagem anexada e questão Q${q.numero_na_prova ?? ""} publicada!`
                              );
                            } else {
                              setAvisoSucesso(
                                `Imagem anexada à questão Q${q.numero_na_prova ?? ""}, mas ela ficou retida para classificação de direitos.`
                              );
                            }
                          }}
                          onError={(msg) => setErro(msg)}
                        />
                      )}

                      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        {q.alternativas.map((alt) => (
                          <div
                            key={alt.letra}
                            className={`rounded-lg border px-3 py-1.5 text-xs ${
                              alt.letra === q.gabarito
                                ? "border-emerald-300 bg-emerald-50 font-semibold text-emerald-900"
                                : "border-slate-200 bg-white text-slate-700"
                            }`}
                          >
                            <span className="font-mono font-bold">{alt.letra})</span>{" "}
                            {alt.texto}
                          </div>
                        ))}
                      </div>

                      {q.comentario_professor && (
                        <p
                          className={`rounded-lg border p-2.5 text-xs ${
                            temConflito
                              ? "border-amber-300 bg-amber-100/70 text-amber-950"
                              : "border-blue-100 bg-blue-50/60 text-slate-700"
                          }`}
                        >
                          <strong
                            className={
                              temConflito ? "text-amber-900" : "text-blue-900"
                            }
                          >
                            Comentário IA:
                          </strong>{" "}
                          {q.comentario_professor}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="mt-4 space-y-3 border-t border-slate-200 pt-3">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-slate-600">
                            Disciplina
                          </label>
                          <CustomSelect
                            size="sm"
                            searchable
                            value={q.disciplina_id}
                            onChange={(val) =>
                              atualizarQuestaoLocal(q.id, {
                                disciplina_id: val,
                                assunto_id: null,
                              })
                            }
                            options={disciplinas.map((d) => ({
                              value: d.id,
                              label: d.nome,
                            }))}
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-slate-600">
                            Assunto
                          </label>
                          <CustomSelect
                            size="sm"
                            searchable
                            value={q.assunto_id ?? ""}
                            onChange={(val) =>
                              atualizarQuestaoLocal(q.id, {
                                assunto_id: val || null,
                              })
                            }
                            options={[
                              { value: "", label: "Sem assunto específico" },
                              ...assuntosDaDisciplina.map((a) => ({
                                value: a.id,
                                label: a.nome,
                              })),
                            ]}
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-600">
                            Gabarito
                          </label>
                          <input
                            type="text"
                            value={q.gabarito}
                            onChange={(e) =>
                              atualizarQuestaoLocal(q.id, {
                                gabarito: e.target.value.toUpperCase(),
                              })
                            }
                            className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-2 text-xs font-bold"
                          />
                        </div>

                        <div className="flex items-end gap-3 pb-1">
                          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                            <input
                              type="checkbox"
                              checked={q.possui_imagem}
                              onChange={(e) =>
                                atualizarQuestaoLocal(q.id, {
                                  possui_imagem: e.target.checked,
                                })
                              }
                            />
                            Tem imagem
                          </label>
                          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                            <input
                              type="checkbox"
                              checked={q.anulada}
                              onChange={(e) =>
                                atualizarQuestaoLocal(q.id, {
                                  anulada: e.target.checked,
                                })
                              }
                            />
                            Anulada
                          </label>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600">
                          Enunciado
                        </label>
                        <textarea
                          rows={3}
                          value={q.enunciado}
                          onChange={(e) =>
                            atualizarQuestaoLocal(q.id, {
                              enunciado: e.target.value,
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600">
                          Comentário do Professor (PRO)
                        </label>
                        <textarea
                          rows={2}
                          value={q.comentario_professor ?? ""}
                          onChange={(e) =>
                            atualizarQuestaoLocal(q.id, {
                              comentario_professor: e.target.value,
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-xs"
                        />
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          disabled={salvandoQuestaoId === q.id}
                          onClick={() => salvarQuestao(q)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800 disabled:opacity-60"
                        >
                          {salvandoQuestaoId === q.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Save className="h-3.5 w-3.5" />
                          )}
                          Salvar Alterações
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        );
      })()}
    </div>
  );
}
