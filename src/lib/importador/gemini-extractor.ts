import { GoogleGenAI, Type } from "@google/genai";

export interface TaxonomiaDisciplina {
  id: string;
  nome: string;
  slug: string;
  assuntos: Array<{
    id: string;
    nome: string;
    slug: string;
  }>;
}

export interface TextoApoioExtraido {
  codigo: string;
  titulo?: string | null;
  conteudo: string;
  fonte?: string | null;
}

export interface QuestaoExtraida {
  numero: number;
  tipo: "multipla_escolha" | "certo_errado";
  disciplina_slug: string;
  assunto_slug: string;
  classificacao_confianca: number;
  classificacao_justificativa: string;
  texto_apoio_codigo?: string | null;
  enunciado: string;
  alternativas: Array<{ letra: string; texto: string }>;
  gabarito: string;
  anulada: boolean;
  possui_imagem: boolean;
  dificuldade: "facil" | "media" | "dificil";
  comentario_professor: string;
  erros_alternativas: Array<{ letra: string; motivo: string }>;
}

export interface ResultadoExtracao {
  textos_apoio: TextoApoioExtraido[];
  questoes: QuestaoExtraida[];
  modeloUtilizado?: string;
}

interface ExtrairProvaParams {
  provaPdfBase64: string;
  gabaritoPdfBase64: string;
  bancaSigla: string;
  orgao: string;
  cargo?: string;
  ano: number;
  caderno: string;
  questaoInicio?: number | null;
  questaoFim?: number | null;
  taxonomia: TaxonomiaDisciplina[];
}

interface QuestaoBrutaSemGabarito {
  numero: number;
  tipo: "multipla_escolha" | "certo_errado";
  disciplina_slug: string;
  assunto_slug: string;
  classificacao_confianca: number;
  classificacao_justificativa: string;
  texto_apoio_codigo?: string | null;
  enunciado: string;
  alternativas: Array<{ letra: string; texto: string }>;
  possui_imagem: boolean;
  dificuldade: "facil" | "media" | "dificil";
}

interface EstruturaProvaExtraida {
  identificacao_caderno?: string | null;
  textos_apoio: TextoApoioExtraido[];
  questoes: QuestaoBrutaSemGabarito[];
}

interface ItemGabaritoExtraido {
  numero: number;
  gabarito: string;
  anulada: boolean;
}

const MODELOS_EXTRACAO = [
  "gemini-3.5-flash",
  "gemini-3-flash-preview",
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-2.5-flash-lite",
  "gemini-2.5-flash",
];

const MODELOS_COMENTARIO_LOTE = [
  "gemini-3.5-flash",
  "gemini-3-flash-preview",
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-2.5-flash-lite",
];

const MODELOS_COMENTARIO_CIRURGICO = [
  "gemini-3.5-flash",
  "gemini-3-flash-preview",
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-2.5-flash-lite",
];

function criarClienteGemini(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Variável GEMINI_API_KEY não configurada no servidor.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { apiVersion: "v1beta" },
  });
}

function isErroTemporario(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes("503") ||
    msg.includes("429") ||
    msg.includes("UNAVAILABLE") ||
    msg.includes("RESOURCE_EXHAUSTED") ||
    msg.toLowerCase().includes("high demand") ||
    msg.toLowerCase().includes("overloaded")
  );
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function executarComFallback<T>(
  modelos: string[],
  executar: (modelo: string) => Promise<T>
): Promise<{ dados: T; modelo: string }> {
  let ultimoErro: unknown = null;

  for (const modelo of modelos) {
    for (let tentativa = 1; tentativa <= 2; tentativa++) {
      try {
        const dados = await executar(modelo);
        return { dados, modelo };
      } catch (err) {
        ultimoErro = err;
        if (isErroTemporario(err)) {
          if (tentativa === 1) {
            await sleep(1800);
            continue;
          }
          await sleep(600);
          break;
        }
        break;
      }
    }
  }

  const detalhe =
    ultimoErro instanceof Error ? ultimoErro.message : String(ultimoErro);
  throw new Error(
    `Falha ao processar com os modelos Gemini disponíveis. Detalhe: ${detalhe}`
  );
}

/**
 * ETAPA 1: Lê EXCLUSIVAMENTE o PDF do Caderno de Prova (sem gabarito e sem comentários)
 * para extrair enunciados, alternativas, textos de apoio, códigos do cabeçalho e taxonomia.
 */
async function extrairEstruturaProva(
  ai: GoogleGenAI,
  params: ExtrairProvaParams
): Promise<{ dados: EstruturaProvaExtraida; modelo: string }> {
  const listaTaxonomia = params.taxonomia
    .map((d) => {
      const assuntosStr = d.assuntos
        .map((a) => `${a.slug} (${a.nome})`)
        .join(", ");
      return `- ${d.slug} (${d.nome}): [${assuntosStr}]`;
    })
    .join("\n");

  const instrucaoFaixa =
    params.questaoInicio || params.questaoFim
      ? `EXTRAIA APENAS as questões de número ${params.questaoInicio ?? 1} até ${params.questaoFim ?? "o final da prova"} (inclusive). Ignore questões fora dessa faixa, mas inclua os textos de apoio necessários para as questões dessa faixa.`
      : `Extraia TODAS as questões objetivas da prova na ordem numérica.`;

  const prompt = `Você é um especialista em extração estruturada de provas de concursos públicos brasileiros.
Analise o PDF do CADERNO DE PROVA anexado (${params.bancaSigla}, ${params.orgao}${params.cargo ? ` — Cargo/Ênfase: "${params.cargo}"` : ""}, Ano ${params.ano}, Caderno "${params.caderno}").

REGRAS OBRIGATÓRIAS:
1. ${instrucaoFaixa} Leia corretamente layouts de duas colunas sem misturar linhas entre colunas.
2. Em "identificacao_caderno", registre os códigos de cabeçalho/rodapé e títulos de bloco impressos no PDF da prova (ex.: "658CB1_01 / 658001_01 - Conhecimentos Básicos e Específicos").
3. TEXTOS DE APOIO E COMANDOS DE BLOCO:
   - Sempre que houver um texto de leitura, situação hipotética, tabela compartilhada ou comando introdutório que vale para um grupo de questões (ex.: "Texto I para os itens 1 a 8", "Considerando o referencial teórico... julgue os itens 51 a 56", "Com base na tabela a seguir, julgue os itens 75 e 76"), coloque esse conteúdo em "textos_apoio" com um código curto (ex.: "BLOCO_1", "TEXTO_2") e vincule "texto_apoio_codigo" a TODAS as questões daquele bloco.
4. IMAGENS, GRÁFICOS E TABELAS:
   - Se a questão depender de gráfico, diagrama (ex.: boxplot, fluxograma, circuito), mapa, charge, foto ou fórmula visual ilegível em texto puro, marque "possui_imagem": true.
   - Se depender apenas de uma tabela pequena e simples de texto/números (2 a 5 colunas), transcreva a tabela em Markdown limpo no texto de apoio ou enunciado e marque "possui_imagem": false.
5. FORMATO CERTO/ERRADO vs MÚLTIPLA ESCOLHA:
   - Para provas estilo Cebraspe de Julgar Itens (sem alternativas A-E), use "tipo": "certo_errado" e alternativas [{"letra":"C","texto":"Certo"},{"letra":"E","texto":"Errado"}].
   - Para provas de múltipla escolha, use "tipo": "multipla_escolha" com as letras A, B, C, D (e E se houver).
6. TAXONOMIA CONTROLADA:
   - Classifique "disciplina_slug" e "assunto_slug" EXCLUSIVAMENTE usando um dos slugs da lista abaixo. Nunca invente disciplina ou assunto.
   - Em "classificacao_confianca", informe de 0 a 1 o quanto você tem certeza do encaixe. Abaixo de 0.70, ou se nenhum assunto encaixar, use "outras" e "classificacao-pendente".
   - Em "classificacao_justificativa", explique em uma frase curta por que esse assunto foi escolhido.
${listaTaxonomia}
7. FIDELIDADE:
   - Mantenha o texto do enunciado e das alternativas fiel ao PDF oficial, sem inventar respostas ou comentários nesta etapa.`;

  return executarComFallback(MODELOS_EXTRACAO, async (modelo) => {
    const response = await ai.models.generateContent({
      model: modelo,
      contents: [
        {
          role: "user",
          parts: [
            {
              inlineData: {
                mimeType: "application/pdf",
                data: params.provaPdfBase64,
              },
            },
            { text: prompt },
          ],
        },
      ],
      config: {
        temperature: 0.1,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            identificacao_caderno: { type: Type.STRING, nullable: true },
            textos_apoio: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  codigo: { type: Type.STRING },
                  titulo: { type: Type.STRING, nullable: true },
                  conteudo: { type: Type.STRING },
                  fonte: { type: Type.STRING, nullable: true },
                },
                required: ["codigo", "conteudo"],
              },
            },
            questoes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  numero: { type: Type.INTEGER },
                  tipo: {
                    type: Type.STRING,
                    enum: ["multipla_escolha", "certo_errado"],
                  },
                  disciplina_slug: { type: Type.STRING },
                  assunto_slug: { type: Type.STRING },
                  classificacao_confianca: { type: Type.NUMBER },
                  classificacao_justificativa: { type: Type.STRING },
                  texto_apoio_codigo: { type: Type.STRING, nullable: true },
                  enunciado: { type: Type.STRING },
                  alternativas: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        letra: { type: Type.STRING },
                        texto: { type: Type.STRING },
                      },
                      required: ["letra", "texto"],
                    },
                  },
                  possui_imagem: { type: Type.BOOLEAN },
                  dificuldade: {
                    type: Type.STRING,
                    enum: ["facil", "media", "dificil"],
                  },
                },
                required: [
                  "numero",
                  "tipo",
                  "disciplina_slug",
                  "assunto_slug",
                  "classificacao_confianca",
                  "classificacao_justificativa",
                  "enunciado",
                  "alternativas",
                  "possui_imagem",
                  "dificuldade",
                ],
              },
            },
          },
          required: ["textos_apoio", "questoes"],
        },
      },
    });

    if (!response.text) {
      throw new Error(`Resposta vazia na extração da prova (${modelo}).`);
    }
    return JSON.parse(response.text) as EstruturaProvaExtraida;
  });
}

/**
 * ETAPA 2: Lê EXCLUSIVAMENTE o PDF do Gabarito Oficial para extrair o mapa exato
 * { numero -> gabarito / anulada } correspondente ao cargo/ênfase/caderno e códigos da prova.
 */
async function extrairMapaGabarito(
  ai: GoogleGenAI,
  params: ExtrairProvaParams,
  numerosQuestoes: number[],
  identificacaoCaderno?: string | null
): Promise<Map<number, ItemGabaritoExtraido>> {
  if (numerosQuestoes.length === 0) {
    return new Map();
  }

  const minQ = Math.min(...numerosQuestoes);
  const maxQ = Math.max(...numerosQuestoes);

  const prompt = `Você é um extrator preciso de gabaritos oficiais de concursos públicos.
Analise o PDF do GABARITO OFICIAL DEFINITIVO anexado.

DADOS DA PROVA ALVO:
- Banca: ${params.bancaSigla}
- Órgão: ${params.orgao}
- Cargo / Ênfase informada: "${params.cargo || "Cargo único"}"
- Caderno: "${params.caderno}"
${identificacaoCaderno ? `- Códigos/Cabeçalhos detectados no PDF da prova: "${identificacaoCaderno}"` : ""}
- Questões solicitadas: do item ${minQ} ao item ${maxQ} (números exatos: ${numerosQuestoes.join(", ")}).

REGRAS OBRIGATÓRIAS:
1. O PDF pode conter várias páginas de cargos/ênfases/cadernos diferentes (ex.: página 1 = Conhecimentos Básicos itens 1 a 50; páginas seguintes = diferentes Ênfases/Cargos itens 51 a 120).
2. Localize EXCLUSIVAMENTE a(s) tabela(s) de Conhecimentos Básicos (se aplicável à faixa solicitada) + a tabela correspondente ao Cargo/Ênfase "${params.cargo || ""}" e códigos "${identificacaoCaderno || ""}" (Caderno "${params.caderno}"). Ignore tabelas de outros cargos/ênfases.
3. Para cada número solicitado, retorne a letra oficial exata ("A", "B", "C", "D", "E" para múltipla escolha, ou "C", "E" para Certo/Errado).
4. Se o item estiver marcado como anulado (ex.: "X", "*", "Anulada", "ANULADO"), retorne "anulada": true e "gabarito": "ANULADA".`;

  const { dados } = await executarComFallback(
    MODELOS_EXTRACAO,
    async (modelo) => {
      const response = await ai.models.generateContent({
        model: modelo,
        contents: [
          {
            role: "user",
            parts: [
              {
                inlineData: {
                  mimeType: "application/pdf",
                  data: params.gabaritoPdfBase64,
                },
              },
              { text: prompt },
            ],
          },
        ],
        config: {
          temperature: 0,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              itens: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    numero: { type: Type.INTEGER },
                    gabarito: { type: Type.STRING },
                    anulada: { type: Type.BOOLEAN },
                  },
                  required: ["numero", "gabarito", "anulada"],
                },
              },
            },
            required: ["itens"],
          },
        },
      });

      if (!response.text) {
        throw new Error(`Resposta vazia na leitura do gabarito (${modelo}).`);
      }
      return JSON.parse(response.text) as { itens: ItemGabaritoExtraido[] };
    }
  );

  const mapa = new Map<number, ItemGabaritoExtraido>();
  for (const item of dados.itens ?? []) {
    const gabLimpo = item.gabarito.trim().toUpperCase();
    const isAnulada =
      item.anulada ||
      gabLimpo === "X" ||
      gabLimpo === "*" ||
      gabLimpo === "ANULADA" ||
      gabLimpo === "ANULADO";
    mapa.set(item.numero, {
      numero: item.numero,
      gabarito: isAnulada ? "ANULADA" : gabLimpo,
      anulada: isAnulada,
    });
  }
  return mapa;
}

interface ItemComentarioGerado {
  numero: number;
  comentario_professor: string;
  erros_alternativas: Array<{ letra: string; motivo: string }>;
}

/**
 * ETAPA 3: Recebe as questões em TEXTO PURO já casadas com o GABARITO OFICIAL DEFINITIVO
 * e gera os comentários didáticos partindo da resposta oficial (sem jamais tentar adivinhar o gabarito).
 */
async function gerarComentariosGuiadosPeloGabarito(
  ai: GoogleGenAI,
  bancaSigla: string,
  questoesComGabarito: Array<{
    numero: number;
    tipo: "multipla_escolha" | "certo_errado";
    enunciado: string;
    alternativas: Array<{ letra: string; texto: string }>;
    gabarito: string;
    textoApoio?: string | null;
  }>
): Promise<Map<number, ItemComentarioGerado>> {
  const resultadoMapa = new Map<number, ItemComentarioGerado>();
  if (questoesComGabarito.length === 0) {
    return resultadoMapa;
  }

  // Processa sub-lotes de até 25 questões em sequência para evitar pico simultâneo de RPM (429/503)
  const TAMANHO_BLOCO = 25;
  const blocos: Array<typeof questoesComGabarito> = [];
  for (let i = 0; i < questoesComGabarito.length; i += TAMANHO_BLOCO) {
    blocos.push(questoesComGabarito.slice(i, i + TAMANHO_BLOCO));
  }

  for (const bloco of blocos) {
      const descricaoQuestoes = bloco
        .map((q) => {
          const prefixoObrigatorio =
            q.tipo === "certo_errado"
              ? q.gabarito === "E"
                ? "Errado."
                : "Certo."
              : `Gabarito: ${q.gabarito}.`;

          const opcoes =
            q.tipo === "multipla_escolha"
              ? `\nAlternativas:\n${q.alternativas
                  .map((a) => `${a.letra}) ${a.texto}`)
                  .join("\n")}`
              : "";

          const apoio = q.textoApoio
            ? `\nTexto/Comando de Apoio (resumo/trecho):\n${q.textoApoio.slice(0, 1800)}`
            : "";

          return `---
QUESTÃO ${q.numero}
Tipo: ${q.tipo}
GABARITO OFICIAL DEFINITIVO DA BANCA (${bancaSigla}): ${q.gabarito} ${
            q.tipo === "certo_errado"
              ? q.gabarito === "E"
                ? "(AFIRMAÇÃO ERRADA / FALSA)"
                : "(AFIRMAÇÃO CERTA / VERDADEIRA)"
              : `(ALTERNATIVA CORRETA: LETRA ${q.gabarito})`
          }
Início obrigatório do comentário: "${prefixoObrigatorio} "${apoio}
Enunciado: ${q.enunciado}${opcoes}`;
        })
        .join("\n\n");

      const prompt = `Você é um professor especialista na banca ${bancaSigla}.
Abaixo estão questões cujos GABARITOS OFICIAIS DEFINITIVOS já foram conferidos e cravados pela banca.

REGRAS INQUEBRÁVEIS:
1. O GABARITO OFICIAL informado em cada questão é SOBERANO, ABSOLUTO e INQUESTIONÁVEL. Você está ESTRITAMENTE PROIBIDO de discordar dele.
2. NÃO tente "julgar" a questão do zero: parta do fato consumado do gabarito oficial e explique tecnicamente QUAL regra gramatical, textual, matemática, conceitual ou pegadinha da banca ${bancaSigla} justifica aquele exato gabarito.
3. Inicie OBRIGATORIAMENTE cada "comentario_professor" com o prefixo indicado na questão ("Certo. ", "Errado. " ou "Gabarito: X. "), em 2 a 4 frases diretas e didáticas.
4. Para questões "certo_errado", retorne "erros_alternativas": []. Para "multipla_escolha", aponte em 1 frase curta o erro de cada alternativa incorreta.

QUESTÕES PARA COMENTAR:
${descricaoQuestoes}`;

      const { dados } = await executarComFallback(
        MODELOS_COMENTARIO_LOTE,
        async (modelo) => {
          const response = await ai.models.generateContent({
            model: modelo,
            contents: prompt,
            config: {
              temperature: 0.1,
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  comentarios: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        numero: { type: Type.INTEGER },
                        comentario_professor: { type: Type.STRING },
                        erros_alternativas: {
                          type: Type.ARRAY,
                          items: {
                            type: Type.OBJECT,
                            properties: {
                              letra: { type: Type.STRING },
                              motivo: { type: Type.STRING },
                            },
                            required: ["letra", "motivo"],
                          },
                        },
                      },
                      required: [
                        "numero",
                        "comentario_professor",
                        "erros_alternativas",
                      ],
                    },
                  },
                },
                required: ["comentarios"],
              },
            },
          });

          if (!response.text) {
            throw new Error(`Resposta vazia ao gerar comentários (${modelo}).`);
          }
          return JSON.parse(response.text) as {
            comentarios: ItemComentarioGerado[];
          };
        }
      );

      for (const item of dados.comentarios ?? []) {
        resultadoMapa.set(item.numero, item);
      }
  }

  return resultadoMapa;
}

/**
 * Pipeline completo "Gabarito Primeiro" em 3 etapas:
 * 1) Extrai enunciados e textos do PDF da Prova.
 * 2) Extrai o mapa oficial do PDF do Gabarito e casa em TypeScript puro.
 * 3) Gera os comentários didáticos já guiados pelo gabarito oficial cravado.
 */
export async function extrairProvaComGemini(
  params: ExtrairProvaParams
): Promise<ResultadoExtracao> {
  const ai = criarClienteGemini();

  // Etapa 1: Extrair estrutura das questões e textos de apoio do PDF da prova
  const { dados: estrutura, modelo: modeloProva } = await extrairEstruturaProva(
    ai,
    params
  );

  const numerosExtraidos = estrutura.questoes.map((q) => q.numero);

  // Etapa 2: Extrair mapa oficial do PDF do gabarito para os números extraídos
  const mapaGabarito = await extrairMapaGabarito(
    ai,
    params,
    numerosExtraidos,
    estrutura.identificacao_caderno
  );

  // Mapa auxiliar de textos de apoio para alimentar os comentários da Etapa 3
  const textoPorCodigo = new Map(
    estrutura.textos_apoio.map((t) => [t.codigo, t.conteudo])
  );

  // Cruzamento determinístico em TypeScript (Questão <-> Gabarito Oficial)
  const questoesCasadas = estrutura.questoes.map((q) => {
    const infoGab = mapaGabarito.get(q.numero);
    const anulada = infoGab ? infoGab.anulada : false;
    const gabarito = infoGab ? infoGab.gabarito : "?";

    return {
      ...q,
      gabarito,
      anulada,
      textoApoioConteudo: q.texto_apoio_codigo
        ? textoPorCodigo.get(q.texto_apoio_codigo) ?? null
        : null,
    };
  });

  // Etapa 3: Gerar comentários apenas para questões válidas (não anuladas e com gabarito localizado)
  const paraComentar = questoesCasadas
    .filter((q) => !q.anulada && q.gabarito !== "?")
    .map((q) => ({
      numero: q.numero,
      tipo: q.tipo,
      enunciado: q.enunciado,
      alternativas: q.alternativas,
      gabarito: q.gabarito,
      textoApoio: q.textoApoioConteudo,
    }));

  const mapaComentarios = await gerarComentariosGuiadosPeloGabarito(
    ai,
    params.bancaSigla,
    paraComentar
  );

  const questoesFinais: QuestaoExtraida[] = questoesCasadas.map((q) => {
    if (q.anulada) {
      return {
        numero: q.numero,
        tipo: q.tipo,
        disciplina_slug: q.disciplina_slug,
        assunto_slug: q.assunto_slug,
        classificacao_confianca: q.classificacao_confianca ?? 0,
        classificacao_justificativa: q.classificacao_justificativa ?? "",
        texto_apoio_codigo: q.texto_apoio_codigo,
        enunciado: q.enunciado,
        alternativas: q.alternativas,
        gabarito: "ANULADA",
        anulada: true,
        possui_imagem: q.possui_imagem,
        dificuldade: q.dificuldade,
        comentario_professor: "Item anulado oficialmente pela banca examinadora.",
        erros_alternativas: [],
      };
    }

    const com = mapaComentarios.get(q.numero);
    return {
      numero: q.numero,
      tipo: q.tipo,
      disciplina_slug: q.disciplina_slug,
      assunto_slug: q.assunto_slug,
      classificacao_confianca: q.classificacao_confianca ?? 0,
      classificacao_justificativa: q.classificacao_justificativa ?? "",
      texto_apoio_codigo: q.texto_apoio_codigo,
      enunciado: q.enunciado,
      alternativas: q.alternativas,
      gabarito: q.gabarito,
      anulada: false,
      possui_imagem: q.possui_imagem,
      dificuldade: q.dificuldade,
      comentario_professor:
        com?.comentario_professor ??
        (q.gabarito === "?"
          ? "Gabarito não localizado automaticamente; revise o gabarito e clique em Regerar IA."
          : ""),
      erros_alternativas: com?.erros_alternativas ?? [],
    };
  });

  return {
    textos_apoio: estrutura.textos_apoio,
    questoes: questoesFinais,
    modeloUtilizado: modeloProva,
  };
}

export interface GerarComentarioCirurgicoParams {
  bancaSigla?: string;
  disciplinaNome?: string;
  textoApoio?: string | null;
  enunciado: string;
  tipo: "multipla_escolha" | "certo_errado";
  alternativas: Array<{ letra: string; texto: string }>;
  gabarito: string;
  anulada: boolean;
}

export interface ComentarioCirurgicoResult {
  comentario_professor: string;
  erros_alternativas: Record<string, string> | null;
  modeloUtilizado: string;
}

/**
 * Gera ou corrige cirurgicamente o comentário de UMA questão individual,
 * ancorando 100% no gabarito oficial definitivo da banca.
 */
export async function gerarComentarioCirurgicoComGemini(
  params: GerarComentarioCirurgicoParams
): Promise<ComentarioCirurgicoResult> {
  const ai = criarClienteGemini();

  const gab = params.gabarito.trim().toUpperCase();
  const prefixoObrigatorio = params.anulada
    ? "Item anulado pela banca."
    : params.tipo === "certo_errado"
      ? gab === "E"
        ? "Errado."
        : "Certo."
      : `Gabarito: ${gab}.`;

  const alternativasTexto = params.alternativas
    .map((a) => `${a.letra}) ${a.texto}`)
    .join("\n");

  const prompt = `Você é um professor especialista em concursos públicos brasileiros${params.bancaSigla ? ` (banca ${params.bancaSigla})` : ""}${params.disciplinaNome ? `, disciplina de ${params.disciplinaNome}` : ""}.

Analise a questão oficial abaixo e redija o comentário didático para alunos assinantes PRO.

${params.textoApoio ? `TEXTO / COMANDO DE APOIO:\n"""\n${params.textoApoio}\n"""\n` : ""}
ENUNCIADO DA QUESTÃO:
"""
${params.enunciado}
"""

OPÇÕES:
${alternativasTexto}

GABARITO OFICIAL DEFINITIVO DA BANCA: ${params.anulada ? "ANULADA" : gab}

REGRAS INQUEBRÁVEIS:
1. O gabarito oficial definitivo da banca (${params.anulada ? "ANULADA" : gab}) é SOBERANO, ABSOLUTO e IMUTÁVEL. Você está ESTRITAMENTE PROIBIDO de discordar dele ou dizer o oposto.
2. Inicie "comentario_professor" OBRIGATORIAMENTE com "${prefixoObrigatorio} ".
3. Encontre com precisão cirúrgica o fundamento técnico, gramatical, textual ou legal (incluindo pegadinhas sutis da banca, como uso dos porquês, regência, pontuação, inversão de conceitos ou extrapolação do texto) que explica por que o gabarito oficial é ${params.anulada ? "ANULADA" : gab}.
4. Seja claro, didático e direto (2 a 4 frases bem construídas).
5. Se o tipo for "certo_errado" ou anulada, retorne "erros_alternativas": []. Se for "multipla_escolha", explique em 1 frase curta o erro de cada alternativa incorreta.`;

  const { dados, modelo } = await executarComFallback(
    MODELOS_COMENTARIO_CIRURGICO,
    async (modeloAtual) => {
      const response = await ai.models.generateContent({
        model: modeloAtual,
        contents: prompt,
        config: {
          temperature: 0.1,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              comentario_professor: { type: Type.STRING },
              erros_alternativas: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    letra: { type: Type.STRING },
                    motivo: { type: Type.STRING },
                  },
                  required: ["letra", "motivo"],
                },
              },
            },
            required: ["comentario_professor", "erros_alternativas"],
          },
        },
      });

      if (!response.text) {
        throw new Error(`Resposta vazia do modelo ${modeloAtual}.`);
      }

      return JSON.parse(response.text) as {
        comentario_professor: string;
        erros_alternativas: Array<{ letra: string; motivo: string }>;
      };
    }
  );

  const errosObj: Record<string, string> = {};
  for (const item of dados.erros_alternativas ?? []) {
    if (item.letra && item.motivo) {
      errosObj[item.letra] = item.motivo;
    }
  }

  return {
    comentario_professor: dados.comentario_professor,
    erros_alternativas: Object.keys(errosObj).length > 0 ? errosObj : null,
    modeloUtilizado: modelo,
  };
}
