import { GoogleGenAI, Type } from "@google/genai";

export interface QuestaoIneditaGerada {
  numero: number;
  tipo: "multipla_escolha" | "certo_errado";
  enunciado: string;
  alternativas: Array<{ letra: string; texto: string }>;
  gabarito: string;
  dificuldade: "facil" | "media" | "dificil";
  comentario_professor: string;
  fundamento_normativo: string;
}

const MODELOS_ECONOMICOS = [
  "gemini-3.5-flash-lite",
  "gemini-3-flash-preview",
  "gemini-2.5-flash-lite",
  "gemini-3.5-flash",
];

function isErroTemporario(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes("503") ||
    msg.includes("429") ||
    msg.includes("UNAVAILABLE") ||
    msg.includes("RESOURCE_EXHAUSTED")
  );
}

export async function gerarQuestoesIneditasComGemini(params: {
  bancaSigla: string;
  bancaEstilo: string;
  disciplinaNome: string;
  assuntoNome?: string | null;
  quantidade: number;
  nivel: "fundamental" | "medio" | "superior";
}): Promise<{ questoes: QuestaoIneditaGerada[]; modeloUtilizado: string }> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Variável GEMINI_API_KEY não configurada no servidor.");
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { apiVersion: "v1beta" },
  });

  const isCertoErrado =
    params.bancaSigla.toLowerCase().includes("cebraspe") ||
    params.bancaEstilo === "certo_errado";

  const instrucaoEstilo = isCertoErrado
    ? `Use o formato CEBRASPE (Certo / Errado):
- "tipo": "certo_errado"
- "alternativas": [{"letra":"C","texto":"Certo"},{"letra":"E","texto":"Errado"}]
- "gabarito": "C" ou "E"
- Crie afirmações objetivas com pegadinhas típicas do Cebraspe (troca de conceitos, exceções legais, restrições indevidas).`
    : `Use o formato Múltipla Escolha (5 alternativas A–E) no estilo da banca ${params.bancaSigla}:
- "tipo": "multipla_escolha"
- "alternativas": exatamente 5 opções com letras A, B, C, D e E.
- "gabarito": "A", "B", "C", "D" ou "E".`;

  const prompt = `Você é um elaborador sênior de questões inéditas de concursos públicos brasileiros, especialista na banca ${params.bancaSigla}.

Crie exatamente ${params.quantidade} questões INÉDITAS e ORIGINAIS (não copie provas existentes) com as seguintes especificações:
- Banca alvo (estilo de cobrança e vocabulário): ${params.bancaSigla}
- Disciplina: ${params.disciplinaNome}
${params.assuntoNome ? `- Assunto específico: ${params.assuntoNome}` : ""}
- Nível de escolaridade: ${params.nivel}

REGRAS OBRIGATÓRIAS:
1. ${instrucaoEstilo}
2. Não dependa de imagens, gráficos ou figuras. Tudo deve ser 100% compreensível em texto.
3. Em "comentario_professor", inicie obrigatoriamente com "Certo. " / "Errado. " (se Cebraspe) ou "Gabarito: <LETRA>. " (se múltipla escolha) e explique em 2 a 3 frases diretas o fundamento técnico/legal da resposta.
4. Varie o gabarito entre as questões para não repetir sempre a mesma letra.
5. Em "fundamento_normativo", cite o dispositivo legal, súmula ou fonte oficial específica que sustenta o gabarito. Não invente artigo, inciso ou jurisprudência; se não houver fundamento verificável, reformule a questão para um tema com base clara.
6. Antes de responder, confira se existe uma única resposta defensável e se o comentário concorda com o gabarito.`;

  let ultimoErro: unknown = null;

  for (const modelo of MODELOS_ECONOMICOS) {
    try {
      const response = await ai.models.generateContent({
        model: modelo,
        contents: prompt,
        config: {
          temperature: 0.4,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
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
                    gabarito: { type: Type.STRING },
                    dificuldade: {
                      type: Type.STRING,
                      enum: ["facil", "media", "dificil"],
                    },
                    comentario_professor: { type: Type.STRING },
                    fundamento_normativo: { type: Type.STRING },
                  },
                  required: [
                    "numero",
                    "tipo",
                    "enunciado",
                    "alternativas",
                    "gabarito",
                    "dificuldade",
                    "comentario_professor",
                    "fundamento_normativo",
                  ],
                },
              },
            },
            required: ["questoes"],
          },
        },
      });

      if (!response.text) {
        throw new Error(`Resposta vazia do modelo ${modelo}.`);
      }

      const parsed = JSON.parse(response.text) as {
        questoes: QuestaoIneditaGerada[];
      };

      return {
        questoes: parsed.questoes ?? [],
        modeloUtilizado: modelo,
      };
    } catch (err) {
      ultimoErro = err;
      if (isErroTemporario(err)) {
        continue;
      }
      continue;
    }
  }

  const detalhe =
    ultimoErro instanceof Error ? ultimoErro.message : String(ultimoErro);
  throw new Error(`Não foi possível gerar as questões agora: ${detalhe}`);
}
